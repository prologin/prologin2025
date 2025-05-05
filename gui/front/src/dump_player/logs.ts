import { COLOR_MAP_SRC } from "../resources.ts";
import { TourMetadata } from "../data/types.ts";

const logsPanel = document.getElementById("metadata-logs") as HTMLElement;
const closeBtn = document.getElementById("metadata-toggle") as HTMLElement;
const closeIcon = document.getElementById("metadata-toggle__icon") as HTMLElement;
const logsContent = document.getElementById("logs-content") as HTMLElement;

let isOpen = true;

export function initLogsTab() {
    closeBtn.addEventListener("click", () => {
        isOpen = !isOpen;
        closeIcon.className = "fa-solid " + (isOpen ? "fa-arrow-right" : "fa-bars");
        logsPanel.className = isOpen ? "open" : "";
    });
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
      <li><img src=${COLOR_MAP_SRC[data.couleur1]} class="color-preview" /> (ID : ${data.couleur1})</li>
      </ul>`;
  else
    entry += `<p>Les prochaines couleurs disponibles sont :</p>
      <ul>
      <li><img src=${COLOR_MAP_SRC[data.couleur1]} class="color-preview" /> (ID : ${data.couleur1})</li>
      <li><img src=${COLOR_MAP_SRC[data.couleur2]} class="color-preview" /> (ID : ${data.couleur2})</li>
      </ul>`;

  if (data.noeudsFusionnes.noeuds != null)
    entry += `<p>Les noeuds ${data.noeudsFusionnes.noeuds.join(", ")} ont été fusionnés sous le noeud ${data.noeudsFusionnes.representant}.`;

  entry += "</div>";

  logsContent.innerHTML += entry;
  logsContent.scrollTop = logsContent.scrollHeight;
}

export function hideLogs() {
  logsPanel.style.display = "none";
}

export function showLogs() {
  logsPanel.style.display = "flex";
}
