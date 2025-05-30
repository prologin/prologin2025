import { TourMetadata } from "../data/types";

let winningScreen: HTMLElement;
let winningPlayer: HTMLElement;
let turnCount: HTMLElement;
let player1Score: HTMLElement;
let player2Score: HTMLElement;
let exitButton: HTMLElement;

let cleanListeners = () => {};

export function showWinningScreen(metadata: TourMetadata, turnNumber: number) {
  if (winningPlayer == null) {
    winningScreen = document.getElementById("winning-overlay") as HTMLElement;
    winningPlayer = document.getElementById("winning-player") as HTMLElement;
    turnCount = document.getElementById("recap-turn-count") as HTMLElement;
    player1Score = document.getElementById("player-1__recap-score") as HTMLElement;
    player2Score = document.getElementById("player-2__recap-score") as HTMLElement;
    exitButton = document.getElementById("winning-screen__close") as HTMLElement;
  }

  if (metadata.scoreJ1 === metadata.scoreJ2)
    winningPlayer.innerText = "Égalité";
  else
    winningPlayer.innerText = `Victoire du Joueur ${metadata.scoreJ1 > metadata.scoreJ2 ? "1" : "2"}`;
  player1Score.innerText = metadata.scoreJ1.toString();
  player2Score.innerText = metadata.scoreJ2.toString();
  winningScreen.style.display = "block";
  turnCount.innerText = turnNumber.toString();

  const getRandomColor = () => {
    const colors = ["#ff6347", "#ffa500", "#32cd32", "#1e90ff", "#ff69b4"];
    return colors[Math.floor(Math.random() * colors.length)];
  };

  for (let i = 0; i < 50; i++) {
    const timeout = Math.random() * 3;
    setTimeout(() => {
      const confetti = document.createElement("div");
      confetti.classList.add("confetti-piece");
      confetti.style.left = `${Math.random() * 100}%`;
      confetti.style.setProperty("--fall-duration", `${Math.random() * 3 + 3}s`);
      confetti.style.setProperty("--confetti-color", getRandomColor());
      winningScreen.appendChild(confetti);
    }, timeout * 1000);
  }

  const clickCallBack = (e: MouseEvent) => {
    if (e.target === winningScreen) {
      hideWinningScreen();
    }
  };

  winningScreen.addEventListener("click", clickCallBack);

  const escapeCallBack = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      hideWinningScreen();
    }
  };

  document.addEventListener("keydown", escapeCallBack);

  const buttonCallBack = () => {
    hideWinningScreen();
  };
  exitButton.addEventListener("click", buttonCallBack);

  cleanListeners = () => {
    winningScreen.removeEventListener("click", clickCallBack);
    document.removeEventListener("keydown", escapeCallBack);
    exitButton.removeEventListener("click", buttonCallBack);
  };
}

export function hideWinningScreen() {
  if (winningScreen == null)
    winningScreen = document.getElementById("winning-overlay") as HTMLElement;

  cleanListeners();
  winningScreen.style.display = "none";
  const confettiPiece = document.getElementsByClassName("confetti-piece");
  for (const child of confettiPiece)
    child.remove();
}
