import "./globals";
import "./style.css";

import TOML from "toml";

import { Visualizer } from "./visualizer/visualizer";
import { loadTextures } from "./textureLoader";

async function run() {
  await loadTextures("/textures");

  const response = await fetch("/santeny.toml");
  const data = await response.text();
  const tomlData = TOML.parse(data);

  const visualiseur = new Visualizer(tomlData["Carte"]);
  visualiseur.draw();
}

run();
