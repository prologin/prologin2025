import { COLOR_MAP } from "../resources.ts";
import { TourMetadata } from "../data/types.ts";

let logsPanel: HTMLElement;
let closeBtn: HTMLElement;
let closeIcon: HTMLElement;
let logsContent: HTMLElement;

let isOpen = true;
const clickCallback = () => {
  isOpen = !isOpen;
  closeIcon.className = "fa-solid " + (isOpen ? "fa-arrow-right" : "fa-bars");
  logsPanel.className = isOpen ? "open" : "";
};

export function initLogsTab() {
  logsPanel = document.getElementById("metadata-logs") as HTMLElement;
  closeBtn = document.getElementById("metadata-toggle") as HTMLElement;
  closeIcon = document.getElementById("metadata-toggle__icon") as HTMLElement;
  logsContent = document.getElementById("logs-content") as HTMLElement;

  closeBtn.removeEventListener("click", clickCallback);
  closeBtn.addEventListener("click", clickCallback);
}

export function clearLogs() {
  logsContent.innerHTML = "";
}

export function addLogEntry(nbTour: number, data: TourMetadata) {
  let entry = `<div class="logs-turn">
  <h3>Tour ${nbTour}</h3>`;


  if (data.aretePrise !== -1)
    entry += `<p>Le <em class="player-${data.joueur}">joueur ${data.joueur}</em> a sélectionné <button class="edge-btn" data-id="${data.aretePrise}">l'arête ${data.aretePrise}</button></p>`;
  else
    entry += `<p>Le <em class="player-${data.joueur}">joueur ${data.joueur}</em> n'a pas pu jouer.`;

  if (data.couleur1 === -1 && data.couleur2 === -1)
    entry += "<p>Toutes les couleurs peuvent être jouées au prochain tour.</p>";
  else if (data.couleur1 === data.couleur2)
    entry += `<p>La prochaine couleur disponible est :
      <ul>
      <li><img src=${COLOR_MAP[data.couleur1].label!} class="color-preview" /> (ID : ${data.couleur1})</li>
      </ul>`;
  else
    entry += `<p>Les prochaines couleurs disponibles sont :</p>
      <ul>
      <li><img src=${COLOR_MAP[data.couleur1].label!} class="color-preview" /> (ID : ${data.couleur1})</li>
      <li><img src=${COLOR_MAP[data.couleur2].label!} class="color-preview" /> (ID : ${data.couleur2})</li>
      </ul>`;

  if (data.noeudsFusionnes.noeuds != null)
    entry += `<p>Les noeuds ${data.noeudsFusionnes.noeuds.join(", ")} ont été fusionnés sous le noeud ${data.noeudsFusionnes.representant}.`;

  entry += "</div>";

  logsContent.innerHTML += entry;
  logsContent.scrollTop = logsContent.scrollHeight;
}

export function hideLogs() {
  if (logsPanel != null) {
    logsPanel.style.display = "none";
  }
}

export function showLogs() {
  if (logsPanel != null) {
    logsPanel.style.display = "flex";
  }
}
