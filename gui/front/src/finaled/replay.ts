import "./theme.css";

import { addOptionContainer, initOptions } from "../option.js";
import { app, initApp } from "../globals";

import { DumpPlayer } from "../dump_player/dump_player.js";
import { IStrategy } from "../data/iStrategy.js";
import { Replay } from "../data/replay.js";
import initPanel from "../dom/hover-panel.js";
import { loadResources } from "../resources";

const replayDiv = document.getElementById("replay") as HTMLElement;

function initFullscreenMode(canvas: HTMLCanvasElement, btn: HTMLButtonElement) {
  const canvasWidth = canvas.width;
  const canvasHeight = canvas.height;

  btn.addEventListener("click", () => {
    const fullscreened = document.fullscreenElement != null;

    if (fullscreened)
      document.exitFullscreen();
    else
      replayDiv.requestFullscreen();
  });

  document.addEventListener("fullscreenchange", () => {
    const fullscreened = document.fullscreenElement != null;

    const width = fullscreened ? window.outerWidth : canvasWidth;
    const height = fullscreened ? window.outerHeight : canvasHeight;    

    app.renderer.resize(width, height);
    btn.innerHTML = `<i class="fa-solid ${fullscreened ? "fa-compress" : "fa-expand"}">`;
    DumpPlayer.visualizer.center();
  });
}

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

  const resp = await fetch(import.meta.env.BASE_URL + "index.html");
  const html = await resp.text();

  const tip = document.createElement("i");
  tip.innerHTML = "Utilisez <kbd>Ctrl</kbd>+molette pour zoomer/dézoomer.";
  tip.classList.add("zoom-tip");
  replayDiv.parentElement!.insertBefore(tip, replayDiv);

  replayDiv.innerHTML = html;
  replayDiv.innerHTML += "<button id=\"fullscreen-btn\" class=\"btn\"><i class=\"fa-solid fa-expand\"></i></button>";

  const dump = await fetch(replayDiv.getAttribute("data-match-dump-url")!);

  initPanel();

  await initApp(replayDiv);

  const canvas = document.getElementsByTagName("canvas")[0] as HTMLCanvasElement;
  const btn = document.getElementById("fullscreen-btn") as HTMLButtonElement;

  await loadResources();

  const replayMenu = document.getElementById("replay-menu") as HTMLElement;
  replayMenu.style.display = "flex";

  const replay: IStrategy = new Replay(await dump.text());
  await DumpPlayer.setStrategy(replay);
  DumpPlayer.visualizer.allowScroll = (e) => e.ctrlKey;
  initFullscreenMode(canvas, btn);
  DumpPlayer.show();
}

document.addEventListener("DOMContentLoaded", async () => {
  await addOptionContainer();
  initOptions();
});


main();
