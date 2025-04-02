import { Application } from "pixi.js";

export const app = new Application();

export async function initApp() {
  await app.init({
    antialias: true,
    background: "#2d4f8c",
    height: window.innerHeight * window.devicePixelRatio,
    preference: "webgl",
    resizeTo: window,
    width: window.innerWidth * window.devicePixelRatio,
  });

  document.body.insertBefore(app.canvas, document.body.firstChild);
}
