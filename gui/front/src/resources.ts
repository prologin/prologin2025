import { Assets, Texture } from "pixi.js";

export let COLOR_MAP: Array<Texture> = [];

export async function loadResources() {
  // Textures
  Assets.add({ alias: "iceberg_simple", src: "/textures/iceberg_simple.png" });
  Assets.add({ alias: "iceberg_multiple_center", src: "/textures/iceberg_simple.png" });
  Assets.add({ alias: "color1", src: "/textures/fond_1.png" });
  Assets.add({ alias: "color2", src: "/textures/fond_2.png" });
  Assets.add({ alias: "color3", src: "/textures/fond_3.png" });
  Assets.add({ alias: "color4", src: "/textures/fond_4.png" });
  Assets.add({ alias: "color5", src: "/textures/fond_5.png" });
  Assets.add({ alias: "color6", src: "/textures/fond_6.png" });
  Assets.add({ alias: "color7", src: "/textures/fond_7.png" });

  // Shader sources
  Assets.add({ alias: "node.vert", loadParser: "loadTxt", src: "/shaders/node.vert" });
  Assets.add({ alias: "node.frag", loadParser: "loadTxt", src: "/shaders/node.frag" });

  await Assets.load([
    "iceberg_simple",
    "iceberg_multiple_center",
    "color1",
    "color2",
    "color3",
    "color4",
    "color5",
    "color6",
    "color7",
    "node.vert",
    "node.frag",
  ]);

  COLOR_MAP = [
    Assets.get("color1"),
    Assets.get("color2"),
    Assets.get("color3"),
    Assets.get("color4"),
    Assets.get("color5"),
    Assets.get("color6"),
    Assets.get("color7"),
  ];
}

