import "./style.css";
import "./dom/init.ts";

import { COLOR_MAP, loadResources, switchMode } from "./resources";
import { EditionMode, Editor } from "./editor/editor";
import { addOptionContainer, initOptions } from "./option.ts";
import { app, initApp } from "./globals";
import { closeCallback, showWarningBeforeQuit, showWarningBox } from "./dom/warningBox.ts";

import { DumpPlayer } from "./dump_player/dump_player.ts";
import { IStrategy } from "./data/iStrategy.ts";
import { MapData } from "./data/mapData";
import { Replay } from "./data/replay.ts";
import TOML from "toml";
import { Visualizer } from "./visualizer/visualizer.ts";

import { initDumpSelector } from "./dom/dump-selector.ts";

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

const editorButton = document.getElementById("editorButton");
const backButton = document.getElementById("backButton");
const colors = document.getElementById("colors");
const editionMenu = document.getElementById("edition-menu");
const replayMenu = document.getElementById("replay-menu") as HTMLElement;

const selectorCallback = async (file: File): Promise<void> => {
  const text = await file.text();
  const firstLine = text.slice(0, text.indexOf("\n"));

  if (firstLine.includes("Carte")) {
    try {
      const map = MapData.parseMap(TOML.parse(text)["Carte"]);
      Editor.mapSaved = map.toString();
      editor = new Editor(map, EditionMode.Move);
      editor.draw();
      app.canvas.style.display = "block";
    } catch (e) {
      showWarningBox("Le format de la carte fournie est invalide");
      console.error("The following error occured:", e);
    }
  }
  else {
    try {
      const replay: IStrategy = new Replay(text);
      await DumpPlayer.setStrategy(replay);
      replayMenu.style.display = "flex";
      app.canvas.style.display = "block";
    } catch (e) {
      showWarningBox("Le format du dump fourni est invalide");
      console.error("The following error occured:", e);
    }
  }
  document.body.focus();
};

initDumpSelector(selectorCallback);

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
    app.canvas.style.display = "block";

    editor = new Editor();
    editor.draw();
    Editor.mapSaved = editor.exporter()?.toString();
  });

  backButton?.addEventListener("click", () => {
    let temp;
    if (editor) {
      temp = editor?.exporter();
    }
    if (temp != null && (Editor.mapSaved == null || temp.toString() !== Editor.mapSaved)) {
      showWarningBeforeQuit("Es-tu sûr de vouloir quitter ta carte n'a pas été sauvegardé !", () => closeSave(editor!), () => closeUnSave(editor!));
      return;
    }
    Editor.mapSaved = MapData.EMPTY_MAP;
    app.canvas.style.display = "none";
    editor?.hide();
    DumpPlayer.hide();
    if (editorButton != null)
      editorButton.style.display = "";
  });

  await loadResources();
}

showMenu();

async function addHelpContainer() {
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
}

document.addEventListener("DOMContentLoaded", async () => {
  await addHelpContainer();
  await addOptionContainer();
  initOptions();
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

const COLORBLIND_COOKIE = "color-blind.value";

const cookies = ("; " + document.cookie).split("; " + COLORBLIND_COOKIE + "=");
const blindInput = (document.getElementById("colorBlindInput") as HTMLInputElement);
if (cookies.length === 2) {
  const cook = cookies.pop()?.split(";").shift();
  blindInput.checked = cook === "true";
}

(document.getElementById("colorBlindInput") as HTMLInputElement)
  ?.addEventListener("change", async () => {
    const old = COLOR_MAP;
    await loadResources();
    const date = new Date(Date.now() + 365 * 24 * 60 * 60000);
    document.cookie = COLORBLIND_COOKIE + "=" + blindInput.checked +
      "; expires=" + date.toUTCString() + "; path=/";
    switchMode(blindInput.checked);
    if (editor !== undefined) {
      editor.redrawAll(old);
    }
    if (DumpPlayer.visualizer !== undefined) {
      DumpPlayer.visualizer.clearMap();
      DumpPlayer.visualizer.draw();
      DumpPlayer.redrawLogs();
    }
  });

function closeSave(editor: Editor) {
  const map = editor.exporter()!;
  if (map.edges.length === 0) {
    showWarningBox("La map sauvegardée est invalide. Celle-ci doit au moins " +
      "contenir 1 arête");
    return;
  }
  if (map.nodes.length < 3) {
    showWarningBox("La map sauvegardée est invalide. Celle-ci doit au moins " +
      "contenir 3 nœuds");
    return;
  }
  const content = map.toString();
  const file = "carte.toml";

  const blob = new Blob([content], { type: "application/toml" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = file;

  // Trigger the download
  document.body.appendChild(a);
  a.click();

  // Cleanup
  document.body.removeChild(a);
  URL.revokeObjectURL(a.href);
  Editor.mapSaved = map.toString();
  closeUnSave(editor);
}

function closeUnSave(editor: Editor) {
  closeCallback();
  Editor.mapSaved = MapData.EMPTY_MAP;
  app.canvas.style.display = "none";
  editor.hide();
  const editorButton = document.getElementById("editorButton");
  if (editorButton != null)
    editorButton.style.display = "";
  Editor.mapSaved = MapData.EMPTY_MAP;
}
