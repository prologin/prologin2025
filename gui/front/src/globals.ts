import { Application } from "pixi.js";

export const app = new Application();

export async function initApp(container: HTMLElement) {
  await app.init({
    antialias: true,
    background: "#2d4f8c",
    preference: "webgl",
    resizeTo: container === document.body ? window : container,
  });

  container.insertBefore(app.canvas, container.firstChild!);
}
