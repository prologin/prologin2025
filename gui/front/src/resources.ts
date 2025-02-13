import { Assets, Texture } from "pixi.js";

export let COLOR_MAP: Array<Texture> = [];

export async function loadResources() {
  if (COLOR_MAP.length !== 0) return;

  const srcs = [
    //"/textures/iceberg_simple.png",
    //"/textures/iceberg_simple.png",
    "/textures/fond_1.png",
    "/textures/fond_2.png",
    "/textures/fond_3.png",
    "/textures/fond_4.png",
    "/textures/fond_5.png",
    "/textures/fond_6.png",
    "/textures/fond_7.png",
    "/textures/fond_8.png",
    "/textures/fond_9.png",
    "/textures/fond_10.png",
  ];
  // Textures
  Assets.add({ alias: "iceberg_simple", src: "/textures/iceberg_simple.png" });
  Assets.add({ alias: "iceberg_multiple_center", src: "/textures/iceberg_simple.png" });
  Assets.add({ alias: "color1", src: srcs[0] });
  Assets.add({ alias: "color2", src: srcs[1] });
  Assets.add({ alias: "color3", src: srcs[2] });
  Assets.add({ alias: "color4", src: srcs[3] });
  Assets.add({ alias: "color5", src: srcs[4] });
  Assets.add({ alias: "color6", src: srcs[5] });
  Assets.add({ alias: "color7", src: srcs[6] });
  Assets.add({ alias: "color8", src: srcs[7] });
  Assets.add({ alias: "color9", src: srcs[8] });
  Assets.add({ alias: "color10", src: srcs[9] });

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
    "color8",
    "color9",
    "color10",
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
    Assets.get("color8"),
    Assets.get("color9"),
    Assets.get("color10"),
  ];

  const colors = document.getElementById("colors");
  for (let val: number = 0; colors && val < srcs.length; val++) {
    const div = document.createElement("div");
    div.className = "oneColor";

    const img = document.createElement("img");
    img.className = "colorImg";
    img.src = srcs[val];
    img.alt = "toto";
    div.appendChild(img);

    const span = document.createElement("span");
    span.className = "colorIndex";
    span.innerText = (val + 1) + "";
    div.appendChild(span);
    colors.appendChild(div);
  }
}

