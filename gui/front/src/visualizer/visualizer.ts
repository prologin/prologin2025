import { Container, Graphics, Matrix } from "pixi.js";
import { MapData, MapTOMLData, isMapData, parseMap } from "./mapParser";
import { COLOR_MAP } from "../resources";
import { NodeMap } from "./noeud/noeudMap";
import { Vector2 } from "../utils/vector2";
import { app } from "../globals";

export class Visualizer {

  nodeTilemap: NodeMap;

  mapData: MapData;

  container: Container;

  scale: number = 0.8;
  static nodeSpriteSize: number = 100;
  static nodeSpacing: number = Visualizer.nodeSpriteSize * 1.4;
  static ARETE_WIDTH: number = 15;


  constructor(mapContent: MapTOMLData | MapData | void) {
    this.container = new Container();
    if (isMapData(mapContent)) {
      this.mapData = mapContent as MapData;
    } else {
      const mapToml: MapTOMLData = mapContent as MapTOMLData;
      this.mapData = mapContent ?
        parseMap(mapToml) : {
          edges: [],
          height: 0,
          invalidEdges: [],
          minX: 0,
          minY: 0,
          nodes: [],
          width: 0,
        };
    }
    this.nodeTilemap = new NodeMap(this.mapData, Visualizer.nodeSpacing, Visualizer.nodeSpriteSize);
  }

  /**
   * @brief Charge une carte dans le visualiseur
   * @param texteCarte: Contenu du fichier de la carte
   */
  loadMap(texteCarte: MapTOMLData) {
    this.mapData = parseMap(texteCarte);
  }

  draw() {
    this.container = new Container();
    const graphics = new Graphics();

    const min = new Vector2(this.mapData.minX, this.mapData.minY);

    const spriteSize = Visualizer.nodeSpriteSize;
    const height = this.mapData.height * Visualizer.nodeSpacing + spriteSize;

    const strokeOffset = new Vector2(Visualizer.nodeSpacing / 2, 0);

    const edges = this.mapData.edges.concat(this.mapData.invalidEdges);
    for (const arete of edges) {
      const start = arete.debut.position.subtract(min).multiply(Visualizer.nodeSpacing).add(strokeOffset);
      const end = arete.fin.position.subtract(min).multiply(Visualizer.nodeSpacing).add(strokeOffset);

      const texture = COLOR_MAP[arete.couleur];
      graphics
        .moveTo(start.x, height - start.y)
        .lineTo(end.x, height - end.y)
        .stroke({
          matrix: Matrix.IDENTITY.scale(spriteSize / texture.width, spriteSize / texture.height),
          texture,
          width: Visualizer.ARETE_WIDTH,
        });
    }

    graphics.zIndex = -1;
    this.container.addChild(graphics);

    this.nodeTilemap.drawNodes(this.container);
    this.container.scale = this.scale;
    app.stage.addChild(this.container);
  }

  hide(): void {
    this.container.destroy();
  }

}
