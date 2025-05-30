import "../style.css";

import { addOptionContainer, initOptions } from "../option.ts";
import { app, initApp } from "../globals";
import { loadResources, switchMode } from "../resources";

import { DumpPlayer } from "../dump_player/dump_player";
import { IStrategy } from "../data/iStrategy";
import { Spectator } from "../data/spectator";
import initPanel from "../dom/hover-panel.js";

async function main() {
  initPanel();
  await initApp(document.body);
  await loadResources();

  app.canvas.style.display = "block";

  const replayMenu = document.getElementById("replay-menu") as HTMLElement;
  const replay: IStrategy = new Spectator();
  DumpPlayer.setStrategy(replay);
  replayMenu.style.display = "flex";
}

main();

const COLORBLIND_COOKIE = "color-blind.value";

const cookies = ("; " + document.cookie).split("; " + COLORBLIND_COOKIE + "=");
const blindInput = (document.getElementById("colorBlindInput") as HTMLInputElement);
if (cookies.length === 2) {
  const cook = cookies.pop()?.split(";").shift();
  blindInput.checked = cook === "true";
}

(document.getElementById("colorBlindInput") as HTMLInputElement)
  ?.addEventListener("change", async () => {
  await loadResources();
  const date = new Date(Date.now() + 365 * 24 * 60 * 60000);
  document.cookie = COLORBLIND_COOKIE + "=" + blindInput.checked +
    "; expires=" + date.toUTCString() + "; path=/";
  switchMode(blindInput.checked);
  if (DumpPlayer.visualizer !== undefined) {
    DumpPlayer.visualizer.clearMap();
    DumpPlayer.visualizer.draw();
    DumpPlayer.redrawLogs();
  }
});

document.addEventListener("DOMContentLoaded", async () => {
  await addOptionContainer();
  initOptions();
});
