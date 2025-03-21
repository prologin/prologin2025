import "./style.css";

import { Editor } from "./editor/editor";
import { IStrategy } from "./data/iStrategy.ts";
import { MapData } from "./data/mapData";
import { Replay } from "./data/replay.ts";
import { Visualizer } from "./visualizer/visualizer";
import { app } from "./globals";
import { loadResources } from "./resources";

const appCanva = app.canvas;

document.oncontextmenu = () => false;
document.body.insertBefore(appCanva, document.body.firstChild);
appCanva.style.display = "none";

let editor: Editor | undefined;
let visualiseur: Visualizer | undefined;
let map: MapData | undefined;

async function run(type: string) {
  appCanva.style.display = "";
  await loadResources();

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

const editorButton = document.getElementById("editorButton");
const visualizerButton = document.getElementById("visualizerButton");
const backButton = document.getElementById("backButton");
const colors = document.getElementById("colors");
const editionMenu = document.getElementById("edition-menu");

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
  appCanva.style.display = "none";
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
