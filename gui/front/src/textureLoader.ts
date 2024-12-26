import { Assets } from "pixi.js";

export async function loadTextures(dossier: string) {
  Assets.add({ alias: "tilemapIn", src: dossier +"/tilemap_in.json" });
  Assets.add({ alias: "tilemapOut", src: dossier +"/tilemap_out.json" });
  await Assets.load(["tilemapIn", "tilemapOut"]);
}
