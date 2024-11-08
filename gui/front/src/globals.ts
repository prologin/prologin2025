import { Application } from "pixi.js";

export const app = new Application();

await app.init({
    width: window.innerWidth,
    height: window.innerHeight,
    background: '#2d4f8c',
    antialias: true,
    resolution: devicePixelRatio
});

document.body.insertBefore(app.canvas, document.body.firstChild);
