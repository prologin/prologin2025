import { COLOR_MAP } from "../resources.ts";
import { IArete } from "../data/iArete.ts";

let hoverPanel: HTMLElement;

let infoID: HTMLElement;
let infoColor: HTMLImageElement;
let infoColorID: HTMLElement;

let logsPanel: HTMLElement;

export default function initHoverPanel() {
 hoverPanel = document.getElementById("edge-info-hover") as HTMLElement;
 infoID = document.getElementById("edge-stats--id") as HTMLElement;
 infoColor = document.getElementById("edge-stats--color") as HTMLImageElement;
 infoColorID = document.getElementById("edge-stats--color-id") as HTMLElement;
 logsPanel = document.getElementById("metadata-logs") as HTMLElement;
}

export function onHoverEnter(edge: IArete, x: number, y: number) {
  infoID.innerText = edge.getId().toString();
  infoColor.src = COLOR_MAP[edge.getCouleur()].label!;
  infoColorID.innerText = edge.getCouleur().toString();

  const width = hoverPanel.offsetWidth;
  const height = hoverPanel.offsetHeight;

  const computedStyle = window.getComputedStyle(logsPanel);
  const logsPanelSize = parseInt(computedStyle.getPropertyValue("margin-right")) +
    logsPanel.offsetWidth;

  hoverPanel.style.left = `${x + width < hoverPanel.parentElement!.offsetWidth - logsPanelSize ? x : x - width}px`;
  hoverPanel.style.top = `${y < height ? y : y - height}px`;

  hoverPanel.style.opacity = "100";
}

export function onHoverExit() {
  hoverPanel.style.opacity = "0";
}
