import "./theme.css";
import { MapData } from "../data/mapData";
import TOML from "toml";
import { Visualizer } from "../visualizer/visualizer";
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

  const mapContent = document.getElementById("map-contents")!.innerText;
  const previewDiv = document.getElementById("map-preview") as HTMLElement;

  const resp = await fetch(import.meta.env.BASE_URL + "index.html");
  const html = await resp.text();
  previewDiv.innerHTML = html;
  
  initPanel();
  
  await initApp(previewDiv);

  await loadResources();

  const tomlData = TOML.parse(mapContent);

  const map = MapData.parseMap(tomlData["Carte"]);

  const visualizer = new Visualizer(map);
  visualizer.allowScroll = (e) => e.ctrlKey;
  visualizer.draw();
}

main();
