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

export let clearSliderListeners = () => {};

export function initSlider(nbTours: number, visualizer: Visualizer, fetchTurnMethod: (_: number) => Tour) {
  turnContainer = document.getElementById("turn-selector") as HTMLElement;

  turnSelector = document.getElementById("turn-selector__range") as HTMLInputElement;
  playButton = document.getElementById("turn-selector__play-btn") as HTMLButtonElement;
  pauseButton = document.getElementById("turn-selector__pause-btn") as HTMLButtonElement;
  stepButton = document.getElementById("turn-selector__step-btn") as HTMLButtonElement;
  backButton = document.getElementById("turn-selector__back-btn") as HTMLButtonElement;

  turnSelector.setAttribute("max", nbTours.toString());
  currentVisualizer = visualizer;

  currentVisualizer.draw();

  const setTurn = (value: number) => {
    const map = fetchTurnMethod(value - 1).map!;
    currentVisualizer.clearMap();
    currentVisualizer.loadMap(map);
    currentVisualizer.draw();
  };

  const stepTurn = () => {
    const val = parseInt(turnSelector.value) + 1;
    turnSelector.value = val.toString();

    if (val === nbTours) {
      playButton.style.display = "block";
      pauseButton.style.display = "none";
      clearInterval(interval);
    }

    setTurn(val);
  };

  const updateInput = (event: Event) => {
    const target: HTMLInputElement = event.target! as HTMLInputElement;
    setTurn(parseInt(target.value));
  };
  turnSelector.addEventListener("input", updateInput);

  const playUpdate = () => {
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

  stepButton.addEventListener("click", stepTurn);

  const backUpdate = () => {
    const val = parseInt(turnSelector.value) - 1;
    turnSelector.value = val.toString();
    setTurn(val);
  };
  backButton.addEventListener("click", backUpdate);

  clearSliderListeners = () => {
    turnSelector.removeEventListener("input", updateInput);
    playButton.removeEventListener("click", playUpdate);
    pauseButton.removeEventListener("click", pauseUpdate);
    stepButton.removeEventListener("click", stepTurn);
    backButton.removeEventListener("click", backUpdate);
  };
}

export function hideSlider() {
  clearInterval(interval);

  currentVisualizer?.hide();
  turnSelector.value = "-1";
  pauseButton.style.display = "none";
  turnContainer.style.display = "none";
}

export function showSlider() {
  currentVisualizer.draw();
  playButton.style.display = "block";
  turnContainer.style.display = "block";
}
