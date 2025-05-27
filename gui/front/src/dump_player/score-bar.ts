import { TourMetadata } from "../data/types";

let scoreBar: HTMLElement;
let scorePlayer1: HTMLElement;
let scorePlayer2: HTMLElement;
let scorePlayer1Bis: HTMLElement;
let scorePlayer2Bis: HTMLElement;

let scoreRecap: HTMLElement;
let scoreRecap1: HTMLElement;
let scoreRecap2: HTMLElement;

let infoTimeout = 0;
export function initScoreBar() {
  scoreBar = document.getElementById("game-score") as HTMLElement;
  scorePlayer1 = document.getElementById("score-bar__player-1") as HTMLElement;
  scorePlayer2 = document.getElementById("score-bar__player-2") as HTMLElement;
  scorePlayer1Bis = document.getElementById("player-1__score") as HTMLElement;
  scorePlayer2Bis = document.getElementById("player-2__score") as HTMLElement;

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
  const j1Perc = total === 0 ? 50 : data.scoreJ1 / total * 100;
  const j2Perc = total === 0 ? 50 : data.scoreJ2 / total * 100;

  console.debug(j1Perc, j2Perc, total);

  scorePlayer1.style.width = `${j1Perc}%`;
  scorePlayer2.style.width = `${j2Perc}%`;

  scoreRecap1.innerText = data.scoreJ1.toString();
  scoreRecap2.innerText = data.scoreJ2.toString();
  scorePlayer1Bis.innerText = data.scoreJ1.toString();
  scorePlayer2Bis.innerText = data.scoreJ2.toString();
}

export function hideScoreBar() {
  if (scoreBar != null) {
    scoreBar.style.display = "none";
  }
  if (scorePlayer1 != null) {
    scorePlayer1.style.display = "none";
  }
  if (scorePlayer2 != null) {
    scorePlayer2.style.display = "none";
  }
}

export function showScoreBar() {
  if (scoreBar != null) {
    scoreBar.style.display = "flex";
  }
  if (scorePlayer1 != null) {
    scorePlayer1.style.display = "block";
  }
  if (scorePlayer2 != null) {
    scorePlayer2.style.display = "block";
  }
}
