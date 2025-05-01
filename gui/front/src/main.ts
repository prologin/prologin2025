import "./style.css";
import "./dom/init.ts";

import { app, initApp } from "./globals";

import { Editor } from "./editor/editor";
import { IStrategy } from "./data/iStrategy.ts";
import { MapData } from "./data/mapData";
import { Replay } from "./data/replay.ts";
import { Visualizer } from "./visualizer/visualizer";

import { loadResources } from "./resources";

document.oncontextmenu = () => false;

let editor: Editor | undefined;
let visualiseur: Visualizer | undefined;
let map: MapData | undefined;

const editorButton = document.getElementById("editorButton");
const visualizerButton = document.getElementById("visualizerButton");
const backButton = document.getElementById("backButton");
const colors = document.getElementById("colors");
const editionMenu = document.getElementById("edition-menu");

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
    editor = new Editor();
    editor.draw();
  } else {
    if (map === undefined) {
      const filename = await fetch("/dump.toml");
      const replay: IStrategy = new Replay(await filename.text());
      for (let i = 0; i < replay.getNombreTour(); i++) {
        const visualiseur = new Visualizer(replay.fetchTour(i - 1).map!!);
        visualiseur.draw();
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    } else {
      new Visualizer(map).draw();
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
