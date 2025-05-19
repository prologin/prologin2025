import { TourMetadata } from "../data/types";

let scoreBar: HTMLElement;
let scorePlayer1: HTMLElement;
let scorePlayer2: HTMLElement;

let scoreRecap: HTMLElement;
let scoreRecap1: HTMLElement;
let scoreRecap2: HTMLElement;

let infoTimeout = 0;
export function initScoreBar() {
  scoreBar = document.getElementById("game-score") as HTMLElement;
  scorePlayer1 = document.getElementById("score-bar__player-1") as HTMLElement;
  scorePlayer2 = document.getElementById("score-bar__player-2") as HTMLElement;

  scoreRecap = document.getElementById("score-recap") as HTMLElement;
  scoreRecap1 = document.getElementById("score-recap__j1") as HTMLElement;
  scoreRecap2 = document.getElementById("score-recap__j2") as HTMLElement;

  scoreBar.addEventListener("mouseenter", () => {
    clearTimeout(infoTimeout);
    scoreRecap.classList.add("visible");
  });

  scoreBar.addEventListener("mouseleave", () => {
    infoTimeout = setTimeout(() => {
      scoreRecap.classList.remove("visible");
    }, 800);
  });
}

export function updateScore(data: TourMetadata) {
  const total = data.scoreJ1 + data.scoreJ2;
  const j1Perc = total === 0 ? 5 : data.scoreJ1 / total * 10;
  const j2Perc = total === 0 ? 5 : data.scoreJ2 / total * 10;

  console.debug(j1Perc, j2Perc, total);

  scorePlayer1.style.width = `${j1Perc}em`;
  scorePlayer2.style.width = `${j2Perc}em`;

  scoreRecap1.innerText = data.scoreJ1.toString();
  scoreRecap2.innerText = data.scoreJ2.toString();
}

export function hideScoreBar() {
  scoreBar.style.display = "none";
  scorePlayer1.style.display = "none";
  scorePlayer2.style.display = "none";
}

export function showScoreBar() {
  scoreBar.style.display = "flex";
  scorePlayer1.style.display = "block";
  scorePlayer2.style.display = "block";
}
