import { DestroyOptions, FederatedPointerEvent, Graphics, Matrix, StrokeInput, Texture } from "pixi.js";
import { EditionMode, MasterType, WAITING_ERR_SEC } from "./editor";
import { COLOR_MAP } from "../resources";
import { EditorNoeud } from "./editorNoeud";
import { IArete } from "../data/iArete";
import { Vector2 } from "../utils/vector2";
import { Visualizer } from "../visualizer/visualizer";

export class EditorArete extends Graphics implements IArete {

  endPos: Vector2 | undefined;

  startingPoint: EditorNoeud | undefined;

  endPoint: EditorNoeud | undefined;

  prevColor: Texture | undefined;

  master: MasterType;

  #error: { nb: number, val: Graphics };

  areteDesign(tex: Texture): StrokeInput {
    return {
      alpha: 1,
      matrix: Matrix.IDENTITY.scale(Visualizer.nodeSpriteSize / tex.width, Visualizer.nodeSpriteSize / tex.height),
      texture: tex,
      width: Visualizer.ARETE_WIDTH,
    };
  }

  constructor(master: MasterType, start?: EditorNoeud, prevColor?: Texture) {
    super();
    this.startingPoint = start;
    this.prevColor = prevColor;
    this.master = master;
    this.#error = { nb: 0, val: new Graphics() };
  }

  static ofIArete(master: MasterType, edge: IArete): EditorArete {
    const start = master.mapData.nodes[edge.getDebut().getId()] as EditorNoeud;
    const end = master.mapData.nodes[edge.getFin().getId()] as EditorNoeud;
    var target = new EditorArete(
      master,
      start,
      COLOR_MAP[edge.getCouleur()],
    );
    target.endPoint = end;
    start.connectedAretes.push(target);
    end.connectedAretes.push(target);
    return target;
  }

  addEvents() {
    this.eventMode = "static";
    this.cursor = "pointer";
    this
      .on("pointerdown", areteDown)
      .on("pointerover", areteOver)
      .on("pointerout", areteOut);
  }

  getId(): number {
    return this.master.allAretes.getChildIndex(this);
  }

  getDebut(): EditorNoeud {
    return this.startingPoint!;
  }

  getFin(): EditorNoeud {
    return this.endPoint!;
  }

  getPosFin(): Vector2 | undefined {
    return this.endPos;
  }

  getProprietaire(): number {
    return 0; // Pas de proprietaire puisque qu'il n'y a eu aucune partie
  }

  getCouleur(): number {
    return COLOR_MAP.indexOf(this.strokeStyle.texture!);
  }

  /**
   * Redraw the node with the given alpha. The rollBack parameter means
   * the prev color will be drawn instead of the current color
   *
   * @param {{alpha?: number, rollBack?: boolean}} [params] - {
   *  alpha: for the opacity. Default: 1
   *  rollBack to set the prev color stored in node. Default: false
   * }
   */
  redraw(params?: { alpha?: number, rollBack?: boolean }) {
    const { alpha: alpha, rollBack: rollBack } = params ?? { alpha: 1, rollBack: false };
    this.clear();
    this.moveTo(this.startingPoint!.x, this.startingPoint!.y);
    this.lineTo(this.endPoint!.x, this.endPoint!.y);
    if (!rollBack) {
      this.stroke(this.areteDesign(COLOR_MAP[this.master.choosenColor]));
    } else {
      this.stroke(this.areteDesign(this.prevColor!));
    }
    this.alpha = alpha ?? 1;
  }

  async showError() {
    this.#error.nb += 1;
    this.#error.val.moveTo(this.startingPoint!.x, this.startingPoint!.y);
    this.#error.val.lineTo(this.endPoint!.x, this.endPoint!.y);
    this.#error.val.stroke({ alpha: 1, color: 0xff0000, width: Visualizer.ARETE_WIDTH + 4 });
    this.master.errorContainer.addChild(this.#error.val);
    await new Promise(r => setTimeout(r, WAITING_ERR_SEC * 1000));
    this.#error.nb -= 1;
    if (this.#error.nb === 0) {
      this.#error.val.clear();
      this.master.errorContainer.removeChild(this.#error.val);
    }
  }

  override destroy(simple?: boolean, options?: DestroyOptions | undefined): void {
    if (this.#error) {
      this.#error.val.clear();
    }
    this.master.allAretes.removeChild(this);
    if (!simple) {
      const indexStart = this.startingPoint?.connectedAretes.indexOf(this);
      if (indexStart !== undefined && indexStart !== -1) {
        this.startingPoint!.connectedAretes.splice(indexStart, 1);
      }
      const indexEnd = this.endPoint?.connectedAretes.indexOf(this);
      if (indexEnd !== undefined && indexEnd !== -1) {
        this.endPoint!.connectedAretes.splice(indexEnd, 1);
      }
    }
    const indexRect = this.master.allObjectByCollisionBox.findIndex(e => e.obj === this);
    if (indexRect !== -1) {
      this.master.allObjectByCollisionBox.splice(indexRect, 1);
    }
    super.destroy(options);
  }
}

function areteDown(event: FederatedPointerEvent) {
  if (!(event.target instanceof EditorArete)) return;
  const target: EditorArete = event.target;
  if (target.master.mode === EditionMode.Move) return;

  const oldMode = target.master.mode;
  if (event.button === 2) {
    target.master.mode = EditionMode.Delete;
  }
  if (target.master.mode === EditionMode.Arete) {
    target.prevColor = target.strokeStyle.texture!;
    target.redraw();
  } else if (target.master.mode === EditionMode.Delete) {
    target.destroy();
    target.master.areteOver = undefined;
  }
  if (event.button === 2) {
    target.master.mode = oldMode;
  }
}

function areteOver(event: FederatedPointerEvent) {
  if (!(event.target instanceof EditorArete)) return;
  const target: EditorArete = event.target;
  if (target.master.mode === EditionMode.Move) return;

  target.master.areteOver = target;
  if (target.master.mode === EditionMode.Arete &&
    COLOR_MAP[target.master.choosenColor] !== target.strokeStyle.texture) {
    target.prevColor = target.strokeStyle.texture!;
    target.redraw({ alpha: 0.5 });
  } else if (target.master.mode === EditionMode.Delete) {
    target.alpha = 0.5;
  }
}

function areteOut(event: FederatedPointerEvent) {
  if (!(event.target instanceof EditorArete)) return;
  const target: EditorArete = event.target;
  if (target.master.mode === EditionMode.Move) return;

  target.master.areteOver = undefined;
  if (target.master.mode === EditionMode.Arete) {
    target.redraw({ alpha: 1, rollBack: true });
  }
  target.alpha = 1;
}

