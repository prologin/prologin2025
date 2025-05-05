import "./style.css";
import "./dom/init.ts";

import { app, initApp } from "./globals";

import { Editor } from "./editor/editor";
import { IStrategy } from "./data/iStrategy.ts";
import { MapData } from "./data/mapData";
import { Replay } from "./data/replay.ts";
import { Visualizer } from "./visualizer/visualizer";

import { loadResources } from "./resources";

document.onkeydown = (ev) => {
  if (ev.ctrlKey === true &&
      (ev.which === 61 ||
       ev.which === 107 ||
       ev.which === 173 ||
       ev.which === 109 ||
       ev.which === 187 ||
       ev.which === 189)) {
    return false;
  }
  return true;
};
window.addEventListener("wheel", (event) => {
  if (event.ctrlKey) {
    event.preventDefault();
  }
}, { passive: false });

document.oncontextmenu = () => false;

let editor: Editor | undefined;
let visualiseur: Visualizer | undefined;
let map: MapData | undefined;

const editorButton = document.getElementById("editorButton");
const visualizerButton = document.getElementById("visualizerButton");
const backButton = document.getElementById("backButton");
const colors = document.getElementById("colors");
const editionMenu = document.getElementById("edition-menu");
const hoverMenu = document.getElementById("node-info-hover");

async function run(type: string) {
  app.canvas.style.display = "block";
  await loadResources();

  if (editionMenu !== null) {
    editionMenu.style.display = "none";
  }
  if (colors !== null) {
    colors.style.display = "none";
  }

  if (type === "editor") {
    if (map === undefined) {
      //const filename = await fetch("/montevideo.toml");
      //const content = await filename.text();
    }
    editor = new Editor();
    editor.draw();
  } else {
    if (map === undefined) {
      const filename = await fetch("/dump.toml");
      const replay: IStrategy = new Replay(await filename.text());
      for (let i = 0; i < replay.getNombreTour(); i++) {
        if (visualiseur !== undefined)
          visualiseur.hide();
        map = replay.fetchTour(i - 1).map!;
        visualiseur = new Visualizer(map);
        visualiseur.draw();
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    } else {
      visualiseur =  new Visualizer(map);
      visualiseur.draw();
    }
  }
}

// TODO: supprimer le menu et lancer directement le visualiseur
async function showMenu() {
  await initApp();
  app.canvas.style.display = "none";

  if (editionMenu !== null) {
    editionMenu.style.display = "none";
  }
  if (colors !== null) {
    colors.style.display = "none";
  }
  if (hoverMenu !== null) {
    hoverMenu.style.opacity = "0";
  }

  editorButton?.addEventListener("click", () => {
    map = undefined;
    editorButton.style.display = "none";
    if (visualizerButton != null)
      visualizerButton.style.display = "none";
    run("editor");
  });

  visualizerButton?.addEventListener("click", () => {
    visualizerButton.style.display = "none";
    if (editorButton != null)
      editorButton.style.display = "none";
    run("visualizer");
  });

  backButton?.addEventListener("click", () => {
    app.canvas.style.display = "none";
    if (map === undefined) {
      map = editor?.exporter();
    }
    editor?.hide();
    visualiseur?.hide();
    if (visualizerButton != null)
      visualizerButton.style.display = "";
    if (editorButton != null)
      editorButton.style.display = "";
  });
}

showMenu();

document.addEventListener("DOMContentLoaded", async () => {
  const container = document.getElementById("help-container")!;

  const resp = await fetch("help.html");
  const html = await resp.text();
  container.innerHTML = html;

  const helpBtn = document.getElementById("helpButton") as HTMLButtonElement;
  const helpOverlay = document.getElementById("help-overlay") as HTMLDivElement;
  helpOverlay.style.display = "none";
  const helpContent = document.getElementById("helpContent") as HTMLDivElement;

  helpBtn.addEventListener("click", () => {
    helpOverlay.style.display = "";
  });

  helpOverlay.addEventListener("click", () => {
    helpOverlay.style.display = "none";
  });

  // Prevent closing when clicking inside the modal box
  helpContent.addEventListener("click", (event) => {
    event.stopPropagation();
  });
});
