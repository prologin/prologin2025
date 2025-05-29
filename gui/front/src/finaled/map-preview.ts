import "./theme.css";

import { app, initApp } from "../globals";

import { MapData } from "../data/mapData";
import TOML from "toml";
import { Visualizer } from "../visualizer/visualizer";
import initPanel from "../dom/hover-panel.js";
import { loadResources } from "../resources";

const previewDiv = document.getElementById("map-preview") as HTMLElement;

function initFullscreenMode(canvas: HTMLCanvasElement, btn: HTMLButtonElement, visualizer: Visualizer) {
  const canvasWidth = canvas.width;
  const canvasHeight = canvas.height;

  btn.addEventListener("click", () => {
    const fullscreened = document.fullscreenElement != null;

    if (fullscreened)
      document.exitFullscreen();
    else
      previewDiv.requestFullscreen();
  });

  document.addEventListener("fullscreenchange", () => {
    const fullscreened = document.fullscreenElement != null;

    const width = fullscreened ? window.outerWidth : canvasWidth;
    const height = fullscreened ? window.outerHeight : canvasHeight;

    app.renderer.resize(width, height);
    btn.innerHTML = `<i class="fa-solid ${fullscreened ? "fa-compress" : "fa-expand"}">`;
    visualizer.center();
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

  const mapContent = document.getElementById("map-contents")!.innerText;

  const resp = await fetch(import.meta.env.BASE_URL + "index.html");
  const html = await resp.text();

  const tip = document.createElement("i");
  tip.innerHTML = "Utilisez <kbd>Ctrl</kbd>+molette pour zoomer/dézoomer.";
  tip.classList.add("zoom-tip");
  previewDiv.parentElement!.insertBefore(tip, previewDiv);

  previewDiv.innerHTML = html;
  previewDiv.innerHTML += "<button id=\"fullscreen-btn\" class=\"btn\"><i class=\"fa-solid fa-expand\"></i></button>";

  initPanel();

  await initApp(previewDiv);

  const canvas = document.getElementsByTagName("canvas")[0] as HTMLCanvasElement;
  const btn = document.getElementById("fullscreen-btn") as HTMLButtonElement;

  await loadResources();

  const tomlData = TOML.parse(mapContent);

  const map = MapData.parseMap(tomlData["Carte"]);

  const visualizer = new Visualizer(map);
  visualizer.allowScroll = (e) => e.ctrlKey;
  initFullscreenMode(canvas, btn, visualizer);
  visualizer.draw(true);
}

main();
