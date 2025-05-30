import { hideWinningScreen, showWinningScreen } from "./winning-screen";

import { IGUI } from "./igui_info";
import { Tour } from "../data/tour";
import { Visualizer } from "../visualizer/visualizer";
import { sliderValues } from "../option";

let turnContainer: HTMLElement;

let turnSelector: HTMLInputElement;
let playButton: HTMLButtonElement;
let pauseButton: HTMLButtonElement;
let stepButton: HTMLButtonElement;
let backButton: HTMLButtonElement;

let interval: number | undefined = undefined;

let currentVisualizer: Visualizer;

let speed: number = 500;

export let clearSliderListeners = () => {};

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

  const speedSlider = (document.getElementById("speed-slider__input") as HTMLInputElement);
  if (speedSlider != null) {
    speedSlider.addEventListener("change", () => {
      const index = parseInt(speedSlider.value);
      let speedV: number = 1;
      if (0 <= index && index < sliderValues.length)
        speedV = parseFloat(sliderValues[index]);
      speed = 500 / speedV;
      if (interval) {
        clearInterval(interval);
        interval = setInterval(() => stepTurn(), speed);
      }
    });
  }

  const setTurn = async (value: number) => {
    const nbTurn = await fetchNbTurn() - 1;
    if (nbTurn !== parseInt(turnSelector.max))
      turnSelector.setAttribute("max", nbTurn.toString());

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

    if (IGUI.isActive && value - 1 === nbTurn) {
      return;
    }

    const turn = await fetchTurnMethod(value - 1);
    const map = turn.map!;
    currentVisualizer.clearMap();
    currentVisualizer.loadMap(map);
    currentVisualizer.draw();

    turnSelector.value = value.toString();
    turnSelector.style.backgroundSize = (value / nbTurn) * 100 + "% 100%";

    if (isLastTurn(value))
      showWinningScreen(turn.metadata, nbTurn);
    else
      hideWinningScreen();
  };

  const stepTurn = async () => {
    const val = parseInt(turnSelector.value) + 1;

    if (isLastTurn(val)) {
      playButton.style.display = "block";
      pauseButton.style.display = "none";
      clearInterval(interval);
      interval = undefined;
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

    interval = setInterval(() => stepTurn(), speed);
  };
  playButton.addEventListener("click", playUpdate);

  const pauseUpdate = () => {
    playButton.style.display = "block";
    pauseButton.style.display = "none";

    clearInterval(interval);
    interval = undefined;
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

  if (IGUI.isActive)
    playUpdate();
}

export function hideSlider() {
  clearInterval(interval);
  interval = undefined;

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
  if (playButton != null && !IGUI.isActive) {
    playButton.style.display = "block";
  }
  if (turnContainer != null) {
    turnContainer.style.display = "block";
  }
}
