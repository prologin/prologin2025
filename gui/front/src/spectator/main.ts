import "../style.css";
import { app, initApp } from "../globals";
import { DumpPlayer } from "../dump_player/dump_player";
import { IStrategy } from "../data/iStrategy";
import { Spectator } from "../data/spectator";
import initPanel from "../dom/hover-panel.js";
import { loadResources } from "../resources";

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
