import { Container, Graphics, Matrix } from "pixi.js";
import { MapData, MapTOMLData, parseMap } from "./mapParser";
import { COLOR_MAP } from "../resources";
import { NodeMap } from "./noeud/noeudMap";
import { Vector2 } from "../utils/vector2";
import { app } from "../globals";

export class Visualizer {

  nodeTilemap: NodeMap;

  mapData: MapData;

  scale: number = 0.8;
  nodeSpriteSize: number = 100;
  nodeSpacing: number = this.nodeSpriteSize * 1.4;

  constructor(mapContent: MapTOMLData) {

    this.mapData = parseMap(mapContent);
    this.nodeTilemap = new NodeMap(this.mapData, this.nodeSpacing, this.nodeSpriteSize);
  }

  /**
   * @brief Charge une carte dans le visualiseur
   * @param texteCarte: Contenu du fichier de la carte
   */
  loadMap(texteCarte: MapTOMLData) {
    this.mapData = parseMap(texteCarte);
  }

  draw() {
    const container = new Container();
    const graphics = new Graphics();

    const min = new Vector2(this.mapData.minX, this.mapData.minY);

    const spriteSize = this.nodeSpriteSize;
    const height = this.mapData.height * this.nodeSpacing + spriteSize;

    const strokeOffset = new Vector2(spriteSize / 2, spriteSize / 2);

    const edges = this.mapData.edges.concat(this.mapData.invalidEdges);
    for (const arete of edges) {
      const start = arete.debut.position.subtract(min).multiply(this.nodeSpacing).add(strokeOffset);
      const end = arete.fin.position.subtract(min).multiply(this.nodeSpacing).add(strokeOffset);

      const texture = COLOR_MAP[arete.couleur];
      graphics
      .moveTo(start.x, height - start.y)
      .lineTo(end.x, height - end.y)
      .stroke({
        matrix: Matrix.IDENTITY.scale(spriteSize / texture.width, spriteSize / texture.height),
        texture,
        width: 10,
      });
    }

    graphics.zIndex = -1;
    container.addChild(graphics);

    this.nodeTilemap.drawNodes(container);
    container.scale = this.scale;
    app.stage.addChild(container);
  }
}
