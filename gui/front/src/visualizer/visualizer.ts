import { Container, FederatedMouseEvent, FederatedPointerEvent, FederatedWheelEvent, Graphics, Matrix } from "pixi.js";
import initHoverPanel, { onHoverEnter, onHoverExit } from "../dom/edge-hover-panel";
import { COLOR_MAP } from "../resources";
import { MapData } from "../data/mapData";
import { NodeMap } from "../data/noeud/noeudMap";
import { Vector2 } from "../utils/vector2";
import { app } from "../globals";

const logsPanel = document.getElementById("metadata-logs") as HTMLElement;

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
  static MAX_NODES: number = 150;
  static DIM_MIN: number = -100;
  static DIM_MAX: number = 100;
  static realMax = (Visualizer.DIM_MAX + 1) * Visualizer.nodeSpacing;
  static realMin = Visualizer.DIM_MIN * Visualizer.nodeSpacing;



  constructor(mapContent: MapData) {
    this.container = new Container();
    this.mapData = mapContent;
    this.nodeTilemap = new NodeMap(this.mapData, Visualizer.nodeSpacing, Visualizer.nodeSpriteSize);
    this.allowMove = () => true;
    this.allowScroll = () => true;
    initHoverPanel();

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
    app.stage.on("mousemove", onMouseMove, this);

    const coordDiv: HTMLDivElement = document.getElementById("coordCursor") as
                                      HTMLDivElement;
    function onMouseMove(event: FederatedMouseEvent) {
      const point = event.getLocalPosition(containerLocal);

      point.x = Math.round(
        ((point.x - Visualizer.nodeSpacing / 2) / Visualizer.nodeSpacing) * 100)
        / 100;
      point.y = Math.round(
        ((point.y - Visualizer.nodeSpacing / 2) / Visualizer.nodeSpacing) * 100)
        / 100;

      coordDiv.innerHTML = "x: " + point.x + ", y: " + point.y;
    }

    function onDragMove(event: FederatedMouseEvent) {
      const scaleFactorX = 1 / containerLocal.scale.x;
      const scaleFactorY = 1 / containerLocal.scale.y;

      const point = containerLocal.parent.toLocal(event.global);
      const pivot = containerLocal.pivot;

      const distLeft = event.globalX * scaleFactorX;
      const distRight = (screen.width - event.globalX) * scaleFactorX;
      const distTop = event.globalY * scaleFactorY;
      const distBot = (screen.height - event.globalY) * scaleFactorY;

      if (distLeft > pivot.x - Visualizer.realMin) {
        point.x = (pivot.x - Visualizer.realMin) * containerLocal.scale.x;
      }
      if (distRight > Visualizer.realMax - pivot.x) {
        point.x = screen.width - (Visualizer.realMax - pivot.x) * containerLocal.scale.x;
      }
      if (distTop > pivot.y - Visualizer.realMin) {
        point.y = (pivot.y - Visualizer.realMin) * containerLocal.scale.y;
      }
      if (distBot > Visualizer.realMax - pivot.y) {
        point.y = screen.height - (Visualizer.realMax - pivot.y) * containerLocal.scale.y;
      }

      containerLocal.position.set(point.x, point.y);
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

      // call DragMove to avoid scrolling out of bound
      onDragMove(event);
    }
  }

  loadMap(map: MapData) {
    this.mapData = map;
    this.nodeTilemap = new NodeMap(this.mapData, Visualizer.nodeSpacing, Visualizer.nodeSpriteSize);
  }

  draw() {
    while (this.container.children[0]) { 
        this.container.removeChild(this.container.children[0]);
    }
    const outline = new Graphics();

    const min = new Vector2(this.mapData.minX, this.mapData.minY);

    const spriteSize = Visualizer.nodeSpriteSize;
    const height = this.mapData.height * Visualizer.nodeSpacing + spriteSize;

    const strokeOffset = new Vector2(Visualizer.nodeSpacing / 2, 0);

    for (const arete of this.mapData.edges) {
      const start = arete.getDebut().getPosition().subtract(min).multiply(Visualizer.nodeSpacing).add(strokeOffset);
      const end = arete.getFin().getPosition().subtract(min).multiply(Visualizer.nodeSpacing).add(strokeOffset);

      const texture = COLOR_MAP[arete.getCouleur()];
      const graphics = new Graphics();
      graphics
        .moveTo(start.x, height - start.y)
        .lineTo(end.x, height - end.y)
        .stroke({
          matrix: Matrix.IDENTITY.scale(spriteSize / texture.width, spriteSize / texture.height),
          texture,
          width: Visualizer.ARETE_WIDTH,
        });

      graphics.interactive = true;
      graphics.on("pointermove", (event: FederatedPointerEvent) => {
        onHoverEnter(arete, event.clientX, event.clientY);
      });
      graphics.on("pointerleave", () => {
        onHoverExit();
      });

      graphics.zIndex = -1;
      this.container.addChild(graphics);

      if (arete.getProprietaire() > 0) {
        const outlineColor = arete.getProprietaire() === 1 ? 0x00ff00 : 0xff0000;

        outline
        .moveTo(start.x, height - start.y)
        .lineTo(end.x, height - end.y)
        .stroke({
          color: outlineColor,
          matrix: Matrix.IDENTITY.scale(spriteSize / texture.width, spriteSize / texture.height),
          width: Visualizer.ARETE_WIDTH + 10,
        });
      }
    }

    outline.zIndex = -2;
    this.container.addChild(outline);

    this.nodeTilemap.drawNodes(this.mapData.bords, this.container);
  }

  hide(): void {
    this.container.destroy();
    app.stage.off("pointerup");
    app.stage.off("pointerup");
    app.stage.off("pointerupoutside");
    app.stage.off("pointerdown");
    app.stage.off("wheel");
    app.stage.off("mousemove");
    const coordDiv: HTMLDivElement = document.getElementById("coordCursor") as HTMLDivElement;
    coordDiv.innerHTML = "";
  }

  clearMap(): void {
    while (this.container.children[0])
      this.container.removeChild(this.container.children[0]);
  }

  focusOnEdge(id: number) {
    const nodeSize = Visualizer.nodeSpriteSize * this.scale;

    const computedStyle = window.getComputedStyle(logsPanel);
    const logsPanelSize = parseInt(computedStyle.getPropertyValue("margin-right")) +
      parseInt(computedStyle.getPropertyValue("width"));

    const screenCenter = new Vector2(window.innerWidth - logsPanelSize,
                                     window.innerHeight - nodeSize).divide(2);


    const edge = this.mapData.edges.find(e => e.getId() === id);

    const min = new Vector2(this.mapData.minX, this.mapData.minY);
    const spacing = Visualizer.nodeSpacing * this.scale;

    const pos = edge!.getDebut().getPosition().add(edge!.getFin().getPosition())
                                              .divide(2)
                                              .subtract(min);

    
    const yOffset = this.mapData.height - pos.y;
    const x = pos.x * spacing + (Math.ceil(pos.x / 2)) * nodeSize;
    const y = yOffset * spacing + (Math.ceil(yOffset / 2)) * nodeSize;

    this.container.pivot.set(x, y);
    this.container.position.set(screenCenter.x, screenCenter.y);
  }
}
