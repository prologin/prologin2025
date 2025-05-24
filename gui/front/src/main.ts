import "./style.css";
import "./dom/init.ts";

import { app, initApp } from "./globals";

import { DumpPlayer } from "./dump_player/dump_player.ts";
import { Editor } from "./editor/editor";
import { IStrategy } from "./data/iStrategy.ts";
import { MapData } from "./data/mapData";
import { Replay } from "./data/replay.ts";
import { Spectator } from "./data/spectator.ts";
import { Visualizer } from "./visualizer/visualizer.ts";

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
  if (ev.shiftKey === true && ev.key === "Escape") {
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
let map: MapData | undefined;

const editorButton = document.getElementById("editorButton");
const visualizerButton = document.getElementById("visualizerButton");
const backButton = document.getElementById("backButton");
const colors = document.getElementById("colors");
const editionMenu = document.getElementById("edition-menu");
const dumpSelector = document.getElementById("dump-selector") as HTMLElement;
const dumpSelectorInput = document.getElementById("dump-selector__input") as HTMLInputElement;
const replayMenu = document.getElementById("replay-menu") as HTMLElement;


dumpSelectorInput?.addEventListener("change", async (e) => {
  const target = e.target! as HTMLInputElement;
  const file: File = target.files![0];
  const replay: IStrategy = new Replay(await file.text());
  DumpPlayer.setStrategy(replay);
  dumpSelector.style.display = "none";
  replayMenu.style.display = "flex";
});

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
    editor = new Editor(map);
    editor.draw();
  } else if (type === "spectator") {
    const replay: IStrategy = new Spectator();
    DumpPlayer.setStrategy(replay);
    dumpSelector.style.display = "none";
    replayMenu.style.display = "flex";
  } else {
    dumpSelector.style.display = "block";
  }
}

// TODO: supprimer le menu et lancer directement le visualiseur
async function showMenu() {
  await initApp(document.body);
  app.canvas.style.display = "none";

  if (editionMenu !== null) {
    editionMenu.style.display = "none";
  }
  if (colors !== null) {
    colors.style.display = "none";
  }

  editorButton?.addEventListener("click", () => {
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
    if (editor) {
      map = editor?.exporter();
    }
    editor?.hide();
    DumpPlayer.hide();
    dumpSelector.style.display = "none";
    if (visualizerButton != null)
      visualizerButton.style.display = "";
    if (editorButton != null)
      editorButton.style.display = "";
  });
}

showMenu();

document.addEventListener("DOMContentLoaded", async () => {
  const container = document.getElementById("help-container")!;

  const resp = await fetch("/pages/help.html");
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

// Set the limit dynamically
const randomGainSelectorBegin = document
  .getElementById("random-gain-selector__begin") as HTMLInputElement;
randomGainSelectorBegin.min = Visualizer.GAIN_MIN.toString();
randomGainSelectorBegin.value = Visualizer.GAIN_MIN.toString();
randomGainSelectorBegin.max = Visualizer.GAIN_MAX.toString();

const randomGainSelectorEnd = document
  .getElementById("random-gain-selector__end") as HTMLInputElement;
randomGainSelectorEnd.min = Visualizer.GAIN_MIN.toString();
randomGainSelectorEnd.value = Visualizer.GAIN_MAX.toString();
randomGainSelectorEnd.max = Visualizer.GAIN_MAX.toString();

const gainInput = document
  .getElementById("gainInput") as HTMLInputElement;

gainInput.min = Visualizer.GAIN_MIN.toString();
gainInput.max = Visualizer.GAIN_MAX.toString();
