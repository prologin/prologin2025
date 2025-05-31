import { CAILLOU_MAP, COLOR_MAP } from "../resources";
import { Container, FederatedMouseEvent, FederatedPointerEvent, FederatedWheelEvent, Graphics, Matrix, Sprite } from "pixi.js";
import initHoverPanel, { onHoverEnter, onHoverExit } from "../dom/edge-hover-panel";
import { Arete } from "../data/arete";
import { DebugPoint } from "../data/debugPoint";
import { IGUI } from "../dump_player/igui_info";
import { INoeud } from "../data/iNoeud";
import { MapData } from "../data/mapData";
import { NodeMap } from "../data/noeud/noeudMap";
import { Vector2 } from "../utils/vector2";
import { app } from "../globals";

const logsPanel = document.getElementById("metadata-logs") as HTMLElement;

export class Visualizer {

  nodeTilemap: NodeMap;

  mapData: MapData;

  container: Container = new Container();

  scale: number = 0.8;

  allowMove: ((_arg0: FederatedMouseEvent) => boolean) = () => true;

  allowScroll: ((_arg0: FederatedMouseEvent) => boolean) = () => true;

  currentArete: number = -1;

  static nodeSpriteSize: number = 100;
  static nodeSpacing: number = Visualizer.nodeSpriteSize * 1.4;
  static ARETE_WIDTH: number = 15;
  static MAX_NODES: number = 150;
  static DIM_MIN: number = -100;
  static DIM_MAX: number = 100;
  static GAIN_MIN: number = -100;
  static GAIN_MAX: number = 100;
  static realMax = (Visualizer.DIM_MAX + 1) * Visualizer.nodeSpacing;
  static realMin = Visualizer.DIM_MIN * Visualizer.nodeSpacing;



  constructor(mapContent: MapData) {
    this.mapData = mapContent;
    this.nodeTilemap = new NodeMap(this.mapData, Visualizer.nodeSpacing, Visualizer.nodeSpriteSize);
    initHoverPanel();

    app.stage.addChild(this.container);
    this.activeMovingAndScrolling();
    this.center();
  }

  activeMovingAndScrolling() {
    // pointer drag and zoom
    app.stage.eventMode = "static";
    app.stage.hitArea = app.screen;

    app.stage.on("pointerup", onDragEnd, this);
    app.stage.on("pointerupoutside", onDragEnd, this);
    app.stage.on("pointerdown", onDragStart, this);
    app.stage.on("wheel", onScroll, this);
    app.stage.on("mousemove", onMouseMove, this);

    const coordDiv: HTMLDivElement = document.getElementById("coordCursorInt") as
      HTMLDivElement;

    // Add default values
    // Defaults to the mouse position is impossible, because it semms
    // complicated to get the mouse position without the mouseevent event
    coordDiv.innerText = "x : 0, y : 0";

    // eslint-disable-next-line no-unused-vars
    function onMouseMove(this: Visualizer, event: FederatedMouseEvent) {
      const point = event.getLocalPosition(this.container);

      point.x = Math.round(
        (((point.x - Visualizer.nodeSpacing / 2) / Visualizer.nodeSpacing) +
          this.mapData.minX) * 100)
        / 100;
      point.y = -Math.round(
        (((point.y - Visualizer.nodeSpacing / 2) / Visualizer.nodeSpacing)) * 100)
        / 100 + this.mapData.height + this.mapData.minY;

      coordDiv.innerText = "x : " + Math.round(point.x) + ", y : " + Math.round(point.y);
    }

    // eslint-disable-next-line no-unused-vars
    function onDragStart(this: Visualizer, event: FederatedPointerEvent) {
      if (!this.allowMove(event)) return;

      // update pivot to preserve the old position
      const position = event.getLocalPosition(this.container);
      this.container.pivot.set(position.x, position.y);

      // this avoids a sudden jump on the first drag
      this.container.position.set(event.global.x, event.global.y);

      app.stage.on("pointermove", this.onDragMove, this);
    }

    // eslint-disable-next-line no-unused-vars
    function onDragEnd(this: Visualizer) {
      app.stage.off("pointermove", this.onDragMove);
    }

    // eslint-disable-next-line no-unused-vars
    function onScroll(this: Visualizer, event: FederatedWheelEvent) {
      if (!this.allowScroll(event)) return;
      // set pivot such that the zoom is centered on the mouse position
      const position = event.getLocalPosition(this.container);
      this.container.pivot.set(position.x, position.y);

      this.container.position.set(event.global.x, event.global.y);

      const delta = event.deltaY;
      if (delta < 0) {
        this.container.scale.x *= 1.1;
        this.container.scale.y *= 1.1;
      } else if (delta > 0) {
        this.container.scale.x *= 0.9;
        this.container.scale.y *= 0.9;
      }
      this.container.scale.x = Math.max(0.2, Math.min(this.container.scale.x, 1.5));
      this.container.scale.y = Math.max(0.2, Math.min(this.container.scale.y, 1.5));

      // call DragMove to avoid scrolling out of bound
      this.onDragMove.call(this, event);
    }
  }
  // eslint-disable-next-line no-unused-vars
  onDragMove(this: Visualizer, event: FederatedMouseEvent) {
    const scaleFactorX = 1 / this.container.scale.x;
    const scaleFactorY = 1 / this.container.scale.y;

    const point = this.container.parent.toLocal(event.global);
    const pivot = this.container.pivot;

    const distLeft = event.globalX * scaleFactorX;
    const distRight = (screen.width - event.globalX) * scaleFactorX;
    const distTop = event.globalY * scaleFactorY;
    const distBot = (screen.height - event.globalY) * scaleFactorY;

    if (distLeft > pivot.x - Visualizer.realMin) {
      point.x = (pivot.x - Visualizer.realMin) * this.container.scale.x;
    }
    if (distRight > Visualizer.realMax - pivot.x) {
      point.x = screen.width - (Visualizer.realMax - pivot.x) * this.container.scale.x;
    }
    if (distTop > pivot.y - Visualizer.realMin) {
      point.y = (pivot.y - Visualizer.realMin) * this.container.scale.y;
    }
    if (distBot > Visualizer.realMax - pivot.y) {
      point.y = screen.height - (Visualizer.realMax - pivot.y) * this.container.scale.y;
    }

    this.container.position.set(point.x, point.y);
  }

  loadMap(map: MapData) {
    this.mapData = map;
    this.nodeTilemap = new NodeMap(this.mapData, Visualizer.nodeSpacing, Visualizer.nodeSpriteSize);
  }

  getTechnicalPosition(node: INoeud): Vector2 {
    const height = this.mapData.height;
    const min = new Vector2(this.mapData.minX, this.mapData.minY);
    const pos = node.getPosition().subtract(min);
    const x = pos.x * Visualizer.nodeSpacing + Visualizer.nodeSpacing / 2;
    const y = (height - pos.y) * Visualizer.nodeSpacing + Visualizer.nodeSpacing / 2;
    return new Vector2(x, y);
  }

  center(): void {
    let perfectPivotX = -(app.renderer.width / this.container.scale.x) / 2;
    let perfectPivotY = -(app.renderer.height / this.container.scale.y) / 2;
    if (this.mapData.nodes.length !== 0) {
      const allX = this.mapData.nodes
        .map(e => this.getTechnicalPosition(e).x);
      perfectPivotX = Math.min(...allX) +
        (Math.max(...allX) - Math.min(...allX)) / 2
        - (app.renderer.width / this.container.scale.x) / 2;

      const allY = this.mapData.nodes
        .map(e => this.getTechnicalPosition(e).y);
      perfectPivotY = Math.min(...allY) +
        (Math.max(...allY) - Math.min(...allY)) / 2
        - (app.renderer.height / this.container.scale.y) / 2;
    }

    app.stage.off("pointermove", this.onDragMove);
    this.container.pivot.set(perfectPivotX, perfectPivotY);
    this.container.position.set(0, 0);
  }


  draw(showGain?: boolean) {
    while (this.container.children[0]) {
      this.container.removeChild(this.container.children[0]);
    }

    const min = new Vector2(this.mapData.minX, this.mapData.minY);

    const spriteSize = Visualizer.nodeSpriteSize;
    const height = this.mapData.height * Visualizer.nodeSpacing + spriteSize;

    const strokeOffset = new Vector2(Visualizer.nodeSpacing / 2, 0);

    for (const arete of this.mapData.edges) {
      const start = arete.getDebut().getPosition().subtract(min).multiply(Visualizer.nodeSpacing).add(strokeOffset);
      const end = arete.getFin().getPosition().subtract(min).multiply(Visualizer.nodeSpacing).add(strokeOffset);

      const texture = COLOR_MAP[arete.getCouleur()];
      const graphics = new Graphics({ zIndex: -1 });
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
        onHoverEnter(arete, event.globalX, event.globalY);
        this.currentArete = arete.getId();
        if (IGUI.isActive && IGUI.canPlay)
          graphics.alpha = 0.5;
        else
          graphics.alpha = 1.0;
      });

      graphics.on("click", () => {
        if (!IGUI.isActive || !IGUI.canPlay)
          return;

        IGUI.selectEdge(arete.getId());
      });

      graphics.on("pointerleave", () => {
        onHoverExit();
        this.currentArete = -1;
        graphics.alpha = 1.0;
      });

      this.container.addChild(graphics);


      const outlineLabel = arete.getDebut().getId() + "_" + arete.getFin().getId();
      const outline = new Graphics({
        label: outlineLabel,
        zIndex: -2,
      });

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
      this.container.addChild(outline);
    }


    this.nodeTilemap.drawNodes(this.mapData.bords, this.container, showGain);

    for (var deb of this.mapData.debugs) {
      let x: number, y: number;
      if (deb instanceof DebugPoint) {
        x = deb.x - min.x;
        y = this.mapData.height - (deb.y - min.y) + 0.5;
      } else if (deb instanceof Arete) {
        const pos = deb.getDebut().getPosition()
          .subtract(min)
          .add(deb.getFin().getPosition().subtract(min))
          .divide(2);
        x = pos.x;
        y = this.mapData.height - pos.y + 0.65;
      } else {
        continue;
      }

      const cailloux = new Container();
      const colors = deb.getDebugCouleur();
      for (const i in colors) {
        const nb = parseInt(i);
        const tex = CAILLOU_MAP[colors[i]];
        cailloux.addChild(new Sprite({
          anchor: 0.5,
          height: Visualizer.nodeSpriteSize * (1 - 0.2 * (nb > 0 ? nb : 0)),
          position: {
            x: (x + 0.5) * Visualizer.nodeSpacing,
            y: (y) * Visualizer.nodeSpacing,
          },
          texture: tex,
          width: Visualizer.nodeSpriteSize * (1 - 0.2 * (nb > 0 ? nb : 0)),
        }));
      }
      this.container.addChild(cailloux);
    }
  }

  hide(): void {
    app.stage.removeChild(this.container);
    this.container.destroy({ children: true });
    app.stage.off("pointerup");
    app.stage.off("pointerupoutside");
    app.stage.off("pointerdown");
    app.stage.off("wheel");
    app.stage.off("mousemove");
    const coordDiv: HTMLDivElement = document.getElementById("coordCursorInt") as HTMLDivElement;
    coordDiv.innerText = "";
  }

  clearMap(): void {
    while (this.container.children[0])
      this.container.removeChild(this.container.children[0]);
  }

  interval: number | undefined;
  timeout: number | undefined;

  focusOnEdge(id: number) {
    const computedStyle = window.getComputedStyle(logsPanel);
    const logsPanelSize = parseInt(computedStyle.getPropertyValue("margin-right")) +
      parseInt(computedStyle.getPropertyValue("width"));

    const centerX = (app.renderer.width / this.container.scale.x) / 2;
    const centerY = (app.renderer.height / this.container.scale.y) / 2;

    const edge = this.mapData.edges.find(e => e.getId() === id);

    if (edge != null) {
      const startPos = this.getTechnicalPosition(edge.getDebut());
      const endPos = this.getTechnicalPosition(edge.getFin());
      const x = startPos.x < endPos.x ? startPos.x + (endPos.x - startPos.x) / 2 :
        endPos.x + (startPos.x - endPos.x) / 2;
      const y = startPos.y < endPos.y ? startPos.y + (endPos.y - startPos.y) / 2 :
        endPos.y + (startPos.y - endPos.y) / 2;

      this.container.pivot.set(x - centerX + logsPanelSize / 2, y - centerY);
      this.container.position.set(0, 0);
    }

    const outline = this.container
      .getChildByLabel(edge?.getDebut().getId() + "_" + edge?.getFin().getId());
    if (outline != null) {
      clearTimeout(this.timeout);
      clearInterval(this.interval);
      const blinking = async () => {
        this.container.removeChild(outline);
        await new Promise(r => setTimeout(r, 500));
        this.container.addChild(outline);
      };
      blinking();
      this.interval = setInterval(() => blinking(), 1000);
      const clear = async () => {
        await new Promise(r => this.timeout = setTimeout(r, 8000));
        clearInterval(this.interval);
      };
      clear();
    }
  }
}
