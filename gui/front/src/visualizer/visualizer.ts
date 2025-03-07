import { Container, FederatedPointerEvent, FederatedWheelEvent, Graphics, Matrix } from "pixi.js";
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

  allowMove: (() => boolean);

  allowScroll: (() => boolean);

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
    this.allowMove = () => true;
    this.allowScroll = () => true;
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
    const containerLocal = this.container;
    const allowMoveLocal = this.allowMove;
    const allowScrollLocal = this.allowScroll;

    // pointer drag and zoom
    app.stage.eventMode = "static";
    app.stage.hitArea = app.screen;

    app.stage.on("pointerup", onDragEnd);
    app.stage.on("pointerupoutside", onDragEnd);
    app.stage.on("pointerdown", onDragStart, this);
    app.stage.on("wheel", onScroll, this);

    function onDragMove(event: FederatedPointerEvent) {
      containerLocal.parent.toLocal(event.global, undefined, containerLocal.position);
    }

    function onDragStart(event: FederatedPointerEvent) {
      if (!allowMoveLocal()) return;

      // update pivot to preserve the old position
      const position = event.getLocalPosition(containerLocal);
      containerLocal.pivot.set(position.x, position.y);

      // this avoids a sudden jump on the first drag
      containerLocal.position.set(event.global.x, event.global.y);

      app.stage.on("pointermove", onDragMove);
    }

    function onDragEnd() {
      app.stage.off("pointermove", onDragMove);
    }

    function onScroll(event: FederatedWheelEvent) {
      if (!allowScrollLocal()) return;
      // set pivot such that the zoom is centered on the mouse position
      const position = event.getLocalPosition(containerLocal);
      containerLocal.pivot.set(position.x, position.y);

      containerLocal.position.set(event.global.x, event.global.y);

      const delta = event.deltaY;
      if (delta < 0) {
        containerLocal.scale.x *= 1.1;
        containerLocal.scale.y *= 1.1;
      } else if (delta > 0) {
        containerLocal.scale.x *= 0.9;
        containerLocal.scale.y *= 0.9;
      }
      containerLocal.scale.x = Math.max(0.4, Math.min(containerLocal.scale.x, 1.5));
      containerLocal.scale.y = Math.max(0.4, Math.min(containerLocal.scale.y, 1.5));
      // deltaY can be 0 if a horizontal scroll is used
    }
  }

  hide(): void {
    this.container.destroy();
    app.stage.off("pointerup");
    app.stage.off("pointerup");
    app.stage.off("pointerupoutside");
    app.stage.off("pointerdown");
    app.stage.off("wheel");
  }

}
