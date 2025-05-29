import { setupSlider } from "./utils/slider";

export const sliderValues: Array<string> = ["0.25", "0.5", "1", "1.5", "2"];

export async function addOptionContainer() {
  const container = document.getElementById("option-container")!;

  const resp = await fetch("/pages/option.html");
  const html = await resp.text();
  container.innerHTML = html;

  const optionBtn = document.getElementById("optionButton") as HTMLButtonElement;
  const optionOverlay = document.getElementById("option-overlay") as HTMLDivElement;
  optionOverlay.style.display = "none";

  optionBtn.addEventListener("click", () => {
    optionOverlay.style.display = "";
  });

  optionOverlay.addEventListener("click", (e) => {
    if ((e.target as HTMLElement).id === "option-overlay") {
      optionOverlay.style.display = "none";
    }
  });
}

export function initOptions() {
  setupSlider("speed-slider", sliderValues.map(a => "x" + a), 2);
}
