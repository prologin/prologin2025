import "./theme.css";
import { DumpPlayer } from "../dump_player/dump_player.js";
import { IStrategy } from "../data/iStrategy.js";
import { Replay } from "../data/replay.js";
import { initApp } from "../globals";
import initPanel from "../dom/hover-panel.js";
import { loadResources } from "../resources";

async function main() {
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

  const replayDiv = document.getElementById("replay") as HTMLElement;

  const resp = await fetch(import.meta.env.BASE_URL + "index.html");
  const html = await resp.text();
  replayDiv.innerHTML = html;

  const dump = await fetch(replayDiv.getAttribute("data-match-dump-url")!);

  initPanel();

  await initApp(replayDiv);

  await loadResources();

  const replayMenu = document.getElementById("replay-menu") as HTMLElement;
  replayMenu.style.display = "flex";

  const replay: IStrategy = new Replay(await dump.text());
  await DumpPlayer.setStrategy(replay);
  DumpPlayer.visualizer.allowScroll = (e) => e.ctrlKey;
  DumpPlayer.show();
}

main();
