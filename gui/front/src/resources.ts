import { Assets, Texture } from "pixi.js";

export let COLOR_MAP: Array<Texture> = [];
const COLOR_MAP_SRC: Array<string> = [
  "textures/fond_1.png",
  "textures/fond_2.png",
  "textures/fond_3.png",
  "textures/fond_4.png",
  "textures/fond_5.png",
  "textures/fond_6.png",
  "textures/fond_7.png",
  "textures/fond_8.png",
  "textures/fond_9.png",
  "textures/fond_10.png",
];

export let CAILLOU_MAP: Array<Texture> = [];
const CAILLOU_MAP_SRC: Array<string> = [
  "textures/caillou_1.png",
  "textures/caillou_2.png",
  "textures/caillou_3.png",
  "textures/caillou_4.png",
];

export let FLAG_MAP: Array<Texture> = [];
const FLAG_MAP_SRC: Array<string> = [
  "textures/otter_flag_fond1.png",
  "textures/otter_flag_fond2.png",
  "textures/otter_flag_fond3.png",
  "textures/otter_flag_fond4.png",
  "textures/otter_flag_fond5.png",
  "textures/otter_flag_fond6.png",
  "textures/otter_flag_fond7.png",
  "textures/otter_flag_fond8.png",
  "textures/otter_flag_fond9.png",
  "textures/otter_flag_fond10.png",
];

export async function loadResources() {
  if (COLOR_MAP.length !== 0) return;

  Assets.init({
    basePath: import.meta.env.BASE_URL,
  });

  // Textures
  Assets.add({ alias: "iceberg_simple", src: "textures/iceberg_simple.png" });
  Assets.add({ alias: "iceberg_multiple_center", src: "textures/iceberg_multiple.png" });
  Assets.add({ alias: "color1", src: COLOR_MAP_SRC[0] });
  Assets.add({ alias: "color2", src: COLOR_MAP_SRC[1] });
  Assets.add({ alias: "color3", src: COLOR_MAP_SRC[2] });
  Assets.add({ alias: "color4", src: COLOR_MAP_SRC[3] });
  Assets.add({ alias: "color5", src: COLOR_MAP_SRC[4] });
  Assets.add({ alias: "color6", src: COLOR_MAP_SRC[5] });
  Assets.add({ alias: "color7", src: COLOR_MAP_SRC[6] });
  Assets.add({ alias: "color8", src: COLOR_MAP_SRC[7] });
  Assets.add({ alias: "color9", src: COLOR_MAP_SRC[8] });
  Assets.add({ alias: "color10", src: COLOR_MAP_SRC[9] });

  Assets.add({ alias: "caillou1", src: CAILLOU_MAP_SRC[0] });
  Assets.add({ alias: "caillou2", src: CAILLOU_MAP_SRC[1] });
  Assets.add({ alias: "caillou3", src: CAILLOU_MAP_SRC[2] });
  Assets.add({ alias: "caillou4", src: CAILLOU_MAP_SRC[3] });

  Assets.add({ alias: "flag_color1", src: FLAG_MAP_SRC[0] });
  Assets.add({ alias: "flag_color2", src: FLAG_MAP_SRC[1] });
  Assets.add({ alias: "flag_color3", src: FLAG_MAP_SRC[2] });
  Assets.add({ alias: "flag_color4", src: FLAG_MAP_SRC[3] });
  Assets.add({ alias: "flag_color5", src: FLAG_MAP_SRC[4] });
  Assets.add({ alias: "flag_color6", src: FLAG_MAP_SRC[5] });
  Assets.add({ alias: "flag_color7", src: FLAG_MAP_SRC[6] });
  Assets.add({ alias: "flag_color8", src: FLAG_MAP_SRC[7] });
  Assets.add({ alias: "flag_color9", src: FLAG_MAP_SRC[8] });
  Assets.add({ alias: "flag_color10", src: FLAG_MAP_SRC[9] });

  // Shader sources
  Assets.add({ alias: "node.vert", loadParser: "loadTxt", src: "shaders/node.vert" });
  Assets.add({ alias: "node.frag", loadParser: "loadTxt", src: "shaders/node.frag" });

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
    "caillou1",
    "caillou2",
    "caillou3",
    "caillou4",
    "flag_color1",
    "flag_color2",
    "flag_color3",
    "flag_color4",
    "flag_color5",
    "flag_color6",
    "flag_color7",
    "flag_color8",
    "flag_color9",
    "flag_color10",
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

  CAILLOU_MAP = [
    Assets.get("caillou1"),
    Assets.get("caillou2"),
    Assets.get("caillou3"),
    Assets.get("caillou4"),
  ];
  FLAG_MAP = [
    Assets.get("flag_color1"),
    Assets.get("flag_color2"),
    Assets.get("flag_color3"),
    Assets.get("flag_color4"),
    Assets.get("flag_color5"),
    Assets.get("flag_color6"),
    Assets.get("flag_color7"),
    Assets.get("flag_color8"),
    Assets.get("flag_color9"),
    Assets.get("flag_color10"),
  ];

  const colors = document.getElementById("colors");
  for (let val: number = 0; colors && val < COLOR_MAP_SRC.length; val++) {
    const div = document.createElement("div");
    div.className = "oneColor";

    const img = document.createElement("img");
    img.className = "colorImg";
    img.src = COLOR_MAP[val].label!;
    img.alt = "color-" + val;
    div.appendChild(img);

    const span = document.createElement("span");
    span.className = "colorIndex";
    span.innerText = val + "";
    div.appendChild(span);
    colors.appendChild(div);
  }

  const randomColorSelectorBegin = document
    .getElementById("random-color-selector__begin") as HTMLInputElement;
  const randomColorSelectorEnd = document
    .getElementById("random-color-selector__end") as HTMLInputElement;

  if (randomColorSelectorBegin != null && randomColorSelectorEnd != null) {
    randomColorSelectorBegin.max = (COLOR_MAP.length - 1).toString();
    randomColorSelectorBegin.value = "0";
    randomColorSelectorEnd.max = (COLOR_MAP.length - 1).toString();
    randomColorSelectorEnd.value = (COLOR_MAP.length - 1).toString();
  }
}
