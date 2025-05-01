import { COLOR_MAP_SRC } from "../resources.ts";
import { Noeud } from "../data/noeud/noeud.ts";

let hoverPanel: HTMLElement;
let childPanel: HTMLElement;

let infoID: HTMLElement;
let infoColor: HTMLImageElement;
let infoColorID: HTMLElement;
let infoGain: HTMLElement;

let childID: HTMLElement;
let childGain: HTMLElement;

export default function init() {
 hoverPanel = document.getElementById("node-info-hover") as HTMLElement;
 childPanel = document.getElementById("child-stats") as HTMLElement;

 infoID = document.getElementById("node-stats--id") as HTMLElement;
 infoColor = document.getElementById("node-stats--color") as HTMLImageElement;
 infoColorID = document.getElementById("node-stats--color-id") as HTMLElement;
 infoGain = document.getElementById("node-stats--gain") as HTMLElement;

 childID = document.getElementById("child-stats--id") as HTMLElement;
 childGain = document.getElementById("child-stats--gain") as HTMLElement;
}

export function onHoverEnter(node: Noeud, x: number, y: number) {
  infoID.innerText = node.id.toString();
  infoColor.src = COLOR_MAP_SRC[node.couleur];
  infoColorID.innerText = node.couleur.toString();
  infoGain.innerText = node.gain.toString();

  const width = hoverPanel.offsetWidth;
  const height = hoverPanel.offsetHeight;

  hoverPanel.style.left = `${x + width < window.innerWidth ? x : x - width}px`;
  hoverPanel.style.top = `${y < height ? y : y - height}px`;

  hoverPanel.style.opacity = "100";
}

export function onHoverExit() {
  hoverPanel.style.opacity = "0";
}

export function onHoverChildEnter(node: Noeud, parent: Noeud, x: number, y: number) {
  childID.innerText = node.id.toString();
  childGain.innerText = node.gain.toString();
  childPanel.style.display = "block";
  onHoverEnter(parent, x, y);
}

export function onHoverChildExit() {
  childPanel.style.display = "none";
  onHoverExit();
}
