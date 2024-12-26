import { MapData, MapTOMLData, parseMap } from "./mapParser";
import { Graphics } from "pixi.js";
import { NodeMap } from "./noeud/noeudMap";
import { Vector2 } from "../utils/vector2";
import { app } from "../globals";

export class Visualizer {

  nodeTilemap: NodeMap;

  mapData: MapData;

  COLOR_MAP: Array<number> = [
    0xff0000,
    0x00ff00,
    0x0000ff,
    0xffff00,
    0xff00ff,
    0x00ffff,
  ];

  scale: number = 0.5;
  nodemapDividingRatio: number = 4;
  nodeSpriteSize: number = 200;

  constructor(mapContent: MapTOMLData) {

    this.mapData = parseMap(mapContent);
    this.nodeTilemap = new NodeMap(this.mapData, this.scale, this.nodemapDividingRatio);
  }

  /**
   * @brief Charge une carte dans le visualiseur
   * @param texteCarte: Contenu du fichier de la carte
   */
  loadMap(texteCarte: MapTOMLData) {
    this.mapData = parseMap(texteCarte);
  }

  draw() {
    const graphics = new Graphics();

    const min = new Vector2(this.mapData.minX, this.mapData.minY);

    const tileSize = this.nodeSpriteSize * this.scale;
    const offset = tileSize / this.nodemapDividingRatio;
    const height = tileSize * (this.nodeTilemap.getTilemapHeight()) / this.nodemapDividingRatio;

    const strokeOffset = new Vector2(offset, offset);

    for (const arete of this.mapData.edges) {
      const start = arete.debut.position.subtract(min).multiply(tileSize).add(strokeOffset);
      const end = arete.fin.position.subtract(min).multiply(tileSize).add(strokeOffset);

      graphics
      .moveTo(start.x, height - start.y)
      .lineTo(end.x, height - end.y)
      .stroke({
        color: this.COLOR_MAP[arete.couleur],
        width: 20 / this.nodemapDividingRatio,
      });
    }

    graphics.zIndex = -1;
    app.stage.addChild(graphics);

    this.nodeTilemap.drawNodes();
  }
}
