import { COLOR_MAP_SRC } from "../resources.ts";
import { INoeud } from "../data/iNoeud.ts";

let hoverPanel: HTMLElement;
let childPanel: HTMLElement;

let infoID: HTMLElement;
let infoColor: HTMLImageElement;
let infoColorID: HTMLElement;
let infoGain: HTMLElement;

let childID: HTMLElement;
let childGain: HTMLElement;

const logsPanel = document.getElementById("metadata-logs") as HTMLElement;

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

export function onHoverEnter(node: INoeud, x: number, y: number) {
  infoID.innerText = node.getId().toString();
  infoColor.src = COLOR_MAP_SRC[node.getCouleur()];
  infoColorID.innerText = node.getCouleur().toString();
  infoGain.innerText = node.getGain().toString();

  const width = hoverPanel.offsetWidth;
  const height = hoverPanel.offsetHeight;

  const computedStyle = window.getComputedStyle(logsPanel);
  const logsPanelSize = parseInt(computedStyle.getPropertyValue("margin-right")) +
    parseInt(computedStyle.getPropertyValue("width"));
  console.log(logsPanelSize);

  hoverPanel.style.left = `${x + width < window.innerWidth - logsPanelSize ? x : x - width}px`;
  hoverPanel.style.top = `${y < height ? y : y - height}px`;

  hoverPanel.style.opacity = "100";
}

export function onHoverExit() {
  hoverPanel.style.opacity = "0";
}

export function onHoverChildEnter(node: INoeud, parent: INoeud, x: number, y: number) {
  childID.innerText = node.getId().toString();
  childGain.innerText = node.getGain().toString();
  childPanel.style.display = "block";
  onHoverEnter(parent, x, y);
}

export function onHoverChildExit() {
  childPanel.style.display = "none";
  onHoverExit();
}
