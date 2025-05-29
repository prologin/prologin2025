import { Tour } from "../data/tour";
import { Visualizer } from "../visualizer/visualizer";

let turnContainer: HTMLElement;

let turnSelector: HTMLInputElement;
let playButton: HTMLButtonElement;
let pauseButton: HTMLButtonElement;
let stepButton: HTMLButtonElement;
let backButton: HTMLButtonElement;

let interval: number | undefined = undefined;

let currentVisualizer: Visualizer;

export let clearSliderListeners = () => { };

export async function initSlider(visualizer: Visualizer, fetchNbTurn: () => Promise<number>, fetchTurnMethod: (_: number) => Promise<Tour>, isLastTurn: (_: number) => boolean) {
  turnContainer = document.getElementById("turn-selector") as HTMLElement;

  turnSelector = document.getElementById("turn-selector__range") as HTMLInputElement;
  playButton = document.getElementById("turn-selector__play-btn") as HTMLButtonElement;
  pauseButton = document.getElementById("turn-selector__pause-btn") as HTMLButtonElement;
  stepButton = document.getElementById("turn-selector__step-btn") as HTMLButtonElement;
  backButton = document.getElementById("turn-selector__back-btn") as HTMLButtonElement;

  turnSelector.setAttribute("max", (await fetchNbTurn() - 1).toString());
  currentVisualizer = visualizer;

  currentVisualizer.draw();

  const setTurn = async (value: number) => {
    const nbTurn = await fetchNbTurn() - 1;
    if (nbTurn !== parseInt(turnSelector.max))
      turnSelector.setAttribute("max", nbTurn.toString());

    const map = (await fetchTurnMethod(value - 1)).map!;
    currentVisualizer.clearMap();
    currentVisualizer.loadMap(map);
    currentVisualizer.draw();

    turnSelector.value = value.toString();
    turnSelector.style.backgroundSize = (value / nbTurn) * 100 + "% 100%";

    if (value === parseInt(turnSelector.min)) {
      backButton.disabled = true;
      stepButton.disabled = false;
    }
    else if (value === parseInt(turnSelector.max)) {
      stepButton.disabled = true;
      backButton.disabled = false;
    }
    else {
      backButton.disabled = false;
      stepButton.disabled = false;
    }
  };

  const stepTurn = async () => {
    const val = parseInt(turnSelector.value) + 1;

    if (isLastTurn(val)) {
      playButton.style.display = "block";
      pauseButton.style.display = "none";
      clearInterval(interval);
    }

    await setTurn(val);
  };

  const stepUpdate = async () => {
    stepTurn();
    pauseUpdate();
  };

  const updateInput = async (event: Event) => {
    const target: HTMLInputElement = event.target! as HTMLInputElement;
    pauseUpdate();
    await setTurn(parseInt(target.value));
  };
  turnSelector.addEventListener("input", updateInput);

  const playUpdate = () => {
    if (isLastTurn(parseInt(turnSelector.value))) {
      return;
    }

    pauseButton.style.display = "block";
    playButton.style.display = "none";

    interval = setInterval(() => stepTurn(), 500);
  };
  playButton.addEventListener("click", playUpdate);

  const pauseUpdate = () => {
    playButton.style.display = "block";
    pauseButton.style.display = "none";

    clearInterval(interval);
  };
  pauseButton.addEventListener("click", pauseUpdate);

  stepButton.addEventListener("click", stepUpdate);

  const backUpdate = async () => {
    const val = parseInt(turnSelector.value) - 1;
    pauseUpdate();
    await setTurn(val);
  };
  backButton.addEventListener("click", backUpdate);

  clearSliderListeners = () => {
    turnSelector.removeEventListener("input", updateInput);
    playButton.removeEventListener("click", playUpdate);
    pauseButton.removeEventListener("click", pauseUpdate);
    stepButton.removeEventListener("click", stepUpdate);
    backButton.removeEventListener("click", backUpdate);
  };
}

export function hideSlider() {
  clearInterval(interval);

  currentVisualizer?.hide();

  if (turnSelector != null) {
    turnSelector.value = "-1";
    turnSelector.style.backgroundSize = "0% 100%";
  }

  if (pauseButton != null) {
    pauseButton.style.display = "none";
  }
  if (turnContainer != null) {
    turnContainer.style.display = "none";
  }
}

export function showSlider() {
  if (currentVisualizer != null) {
    currentVisualizer.draw();
  }
  if (playButton != null) {
    playButton.style.display = "block";
  }
  if (turnContainer != null) {
    turnContainer.style.display = "block";
  }
}
