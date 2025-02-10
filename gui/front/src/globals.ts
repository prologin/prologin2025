import { Application } from "pixi.js";

export const app = new Application();

await app.init({
    antialias: true,
    background: "#2d4f8c",
    height: window.innerHeight,
    preference: "webgl",
    resizeTo: window,
    resolution: devicePixelRatio,
    width: window.innerWidth,
});

document.body.insertBefore(app.canvas, document.body.firstChild);
