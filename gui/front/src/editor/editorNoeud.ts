import { DestroyOptions, FederatedPointerEvent, FederatedWheelEvent, FillInput, Graphics, Matrix, StrokeInput, Text, TextStyle, Texture } from "pixi.js";
import { EditionMode, MasterType, WAITING_ERR_SEC, isCollide } from "./editor";
import { COLOR_MAP } from "../resources";
import { EditorArete } from "./editorArete";
import { INoeud } from "../data/iNoeud";
import { MapData } from "../data/mapData";
import { Vector2 } from "../utils/vector2";
import { Visualizer } from "../visualizer/visualizer";


export class EditorNoeud extends Graphics implements INoeud {

  isSet: boolean;

  connectedAretes: Array<EditorArete>;

  prevColor: Texture;

  master: MasterType;

  errorStroke: { nb: number, val: StrokeInput };

  gain: number = 0;

  gainText: Text = new Text({
    eventMode: "none",
    style: new TextStyle({
      align: "center",
      fill: "#FFFFFF",
      fontSize: 32,
      stroke: { color: "#000000", join: "round", width: 3 },
    }),
  });

  nodeDesign(tex: Texture): FillInput {
    return {
      matrix: Matrix.IDENTITY.scale(
        Visualizer.nodeSpriteSize / tex.width,
        Visualizer.nodeSpriteSize / tex.height),
      texture: tex,
    };
  }

  constructor(master: MasterType, tex: Texture) {
    super();

    const gainInput = document
      .getElementById("gainInput") as HTMLInputElement;

    const g1 = parseInt(gainInput.value);
    if (Visualizer.GAIN_MIN <= g1 && g1 <= Visualizer.GAIN_MAX) {
      this.gain = g1;
    }
    this.gainText.text = this.gain;

    this.master = master;
    this.master.gainTexts.addChild(this.gainText);
    this.gainText.anchor.set(0.5, 0.5);
    this.isSet = false;
    this.connectedAretes = [];
    this.prevColor = tex;
    this.circle(0, 0, Visualizer.nodeSpriteSize / 2)
      .fill(this.nodeDesign(tex));
    this.alpha = 0;
    this.interactive = true;
    this.on("pointerover", onNodeOver, this)
      .on("pointerout", onNodeOut, this)
      .on("pointerdown", onNodeDown, this)
      .on("mouseup", onNodeUp, this)
      .on("wheel", onWheel, this);

    this
      .on("pointerupoutside", e => {
        if (e.target instanceof EditorNoeud) return;
        this.master.edgeDragCreation = this.master.edgeDragCreation ? false : undefined;
      });

    this.errorStroke = { nb: 0, val: { alpha: 1, color: 0xff0000, width: 10 } };
  }

  static ofINoeud(master: MasterType, node: INoeud, mapData: MapData): EditorNoeud {
    var target = new EditorNoeud(master, COLOR_MAP[node.getCouleur()]);
    const pos = node.getPosition().subtract(new Vector2(mapData.minX, mapData.minY));
    target.setPosition(
      pos.x * Visualizer.nodeSpacing + Visualizer.nodeSpacing / 2,
      (mapData.height - pos.y) * Visualizer.nodeSpacing + Visualizer.nodeSpacing / 2);
    target.gain = node.getGain();
    target.isSet = true;
    return target;
  }

  getId(): number {
    return this.master.allSettedNodes.getChildIndex(this);
  }

  getGain(): number {
    return this.gain;
  }

  getParent(): EditorNoeud | null {
    return null;
  }

  getCouleur(): number {
    return COLOR_MAP.indexOf(this.fillStyle.texture!);
  }

  getNoeudsAmas(): EditorNoeud[] {
    return [];
  }

  getPosition(): Vector2 {
    const x = this.x;
    const y = this.y;
    return new Vector2(x, y);
  }

  getAretesLiees(): EditorArete[] {
    return this.connectedAretes;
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
    const pos = this.position;
    this.clear();
    this.setPosition(pos.x, pos.y);
    this.circle(0, 0, Visualizer.nodeSpriteSize / 2);
    if (!rollBack) {
      this.fill(this.nodeDesign(COLOR_MAP[this.master.choosenColor]));
    } else {
      this.fill(this.nodeDesign(this.prevColor));
    }
    this.errorStroke.nb = -1;
    this.alpha = alpha ?? 1;
    this.gainText.alpha = alpha === 0 ? 0 : 1;
    this.redrawGain();
  }

  redrawGain() {
    this.gainText.text = this.gain;
  }

  setPosition(x: number, y: number) {
    this.position.set(x, y);
    this.gainText.position.set(x, y);
  }

  async showError() {
    this.errorStroke.nb = this.errorStroke.nb <= 0 ? 1 : this.errorStroke.nb + 1;
    this.stroke(this.errorStroke.val);
    await new Promise(r => setTimeout(r, WAITING_ERR_SEC * 1000));
    this.errorStroke.nb -= 1;
    if (this.errorStroke.nb === 0 && this.isSet) {
      this.redraw({ alpha: this.alpha, rollBack: true });
    }
  }

  override destroy(options?: DestroyOptions | undefined): void {
    this.master.gainTexts.removeChild(this.gainText);
    this.gainText.destroy();
    super.destroy(options);
  }
}

function onNodeOver(event: FederatedPointerEvent) {
  if (!(event.target instanceof EditorNoeud)) return;
  const target: EditorNoeud = event.target;
  if (target.master.mode === EditionMode.Move) return;

  const oldMode = target.master.mode;
  if (target.master.shiftKey) {
    target.master.mode = EditionMode.Arete;
  }
  if (target.isSet) {
    if (target.master.mode === EditionMode.Node &&
        !target.master.ctrlKey &&
        target.fillStyle.texture !== COLOR_MAP[target.master.choosenColor]) {
      target.prevColor = target.fillStyle.texture!;
      target.redraw({ alpha: 0.5 });
    } else if (target.master.mode === EditionMode.Arete) {
      target.alpha = 0.5;
      if (target.master.startingPoint !== undefined) {
        target.master.arete!.clear();
        target.master.arete!.moveTo(target.master.startingPoint.x, target.master.startingPoint.y);
        target.master.arete!.lineTo(target.x, target.y);
        target.master.arete!.stroke(target.master.arete!.areteDesign(COLOR_MAP[target.master.choosenColor]));
        target.master.arete!.endPos = new Vector2(target.x, target.y);
      }
    } else if (target.master.mode === EditionMode.Delete) {
      target.alpha = 0.5;
      target.connectedAretes.forEach((e: Graphics) => e.alpha = 0.5);
    }
  } else {
    if (target.master.mode === EditionMode.Node) {
      target.prevColor = target.fillStyle.texture!;
      target.redraw({ alpha: 0.5 });
    } else if (target.master.edgeDragCreation) {
      target.prevColor = target.fillStyle.texture!;
      target.redraw({ alpha: 0.5 });
      if (target.master.startingPoint !== undefined) {
        target.master.arete!.clear();
        target.master.arete!.moveTo(target.master.startingPoint.x, target.master.startingPoint.y);
        target.master.arete!.lineTo(target.x, target.y);
        target.master.arete!.stroke(target.master.arete!.areteDesign(COLOR_MAP[target.master.choosenColor]));
        target.master.arete!.endPos = new Vector2(target.x, target.y);
      }
    }
  }
  target.master.mode = oldMode;
}


function onNodeOut(event: FederatedPointerEvent) {
  if (!(event.target instanceof EditorNoeud)) return;
  const target: EditorNoeud = event.target;
  if (target.master.mode === EditionMode.Move) return;

  const oldMode = target.master.mode;
  if (target.master.mode === EditionMode.Node) {
    target.redraw({ alpha: 1, rollBack: true });
  } else if (target.master.mode === EditionMode.Delete) {
    target.connectedAretes.forEach((e: Graphics) => e.alpha = 1);
  }
  if (target.isSet) {
    target.prevColor = target.fillStyle.texture!;
    target.redraw({ alpha: 1, rollBack: true });
  } else {
    target.redraw({ alpha: 0 });
  }
  target.master.mode = oldMode;
}

function onNodeDown(event: FederatedPointerEvent) {
  if (!(event.target instanceof EditorNoeud) || event.button === 1) return;
  const target: EditorNoeud = event.target;
  if (target.master.mode === EditionMode.Move) return;

  const oldMode = target.master.mode;
  if (event.button === 2 && target.master.mode === EditionMode.Node) {
    target.master.mode = EditionMode.Delete;
  } else if (target.master.shiftKey) {
    target.master.mode = EditionMode.Arete;
  }

  const showError = (a: EditorArete) => {
    a.showError();
    return false;
  };

  if (target.isSet) {
    if (target.master.mode === EditionMode.Node) {
      if (target.master.ctrlKey) {
        const gainInput = document.getElementById("gainInput") as HTMLInputElement;
        const gain = parseInt(gainInput.value);
        target.gain = -100 <= gain && gain <= 100 ? gain : 0;
        target.redrawGain();
      } else {
        target.prevColor = target.fillStyle.texture!;
        target.alpha = 1;
      }
    } else if (target.master.mode === EditionMode.Arete) {
      if (target.master.edgeDragCreation === undefined) {
        target.master.edgeDragCreation = true;
      }
      if (target.master.startingPoint === undefined) {
        target.master.startingPoint = target;
        target.master.arete = new EditorArete(target.master);
        target.connectedAretes.push(target.master.arete);
        target.master.allAretes.addChild(target.master.arete);
        target.master.arete.startingPoint = target;
      } else if (target.master.startingPoint !== target
        && target.connectedAretes.every(
          (a: EditorArete) => !(
            (a.startingPoint === target.master.startingPoint && a.endPoint === target) ||
            (a.startingPoint === target && a.endPoint === target.master.startingPoint)) ||
            showError(a)) &&
              !isCollide(target.master.allObjectByCollisionBox,
          { endPoint: target, startingPoint: target.master.startingPoint },
          target.master.arete!)
      ) {
        const temp = target.master.arete!;
        temp.startingPoint = target.master.startingPoint;
        temp.endPoint = target;
        target.master.arete = new EditorArete(target.master);

        temp.prevColor = temp.strokeStyle.texture!;
        temp.redraw();

        temp.addEvents();
        target.connectedAretes.push(temp);
        target.master.startingPoint = undefined;

        target.master.edgeDragCreation = undefined;
      }
    } else if (target.master.mode === EditionMode.Delete) {
      target.isSet = false;
      target.master.mapData.removeNode(target);
      if (oldMode !== EditionMode.Delete) {
        target.redraw({ alpha: 0.5 });
      } else {
        target.redraw({ alpha: 0 });
      }
      //target.master.allSettedNodes.removeChild(target);
      target.connectedAretes.forEach((e: EditorArete) => {
        if (e.startingPoint !== target) {
          const indexStart = e.startingPoint?.connectedAretes.indexOf(e);
          if (indexStart !== undefined && indexStart !== -1) {
            e.startingPoint?.connectedAretes.splice(indexStart, 1);
          }
        } else {
          const indexEnd = e.endPoint?.connectedAretes.indexOf(e);
          if (indexEnd !== undefined && indexEnd !== -1) {
            e.endPoint!.connectedAretes.splice(indexEnd, 1);
          }
        }
        e.destroy(true);
      });

      const indexRect = target.master.allObjectByCollisionBox.findIndex(e => e.obj === target);
      if (indexRect !== -1) {
        target.master.allObjectByCollisionBox.splice(indexRect, 1);
      }
      target.connectedAretes = [];
    }
  } else if (target.master.mapData.nodes.length !== Visualizer.MAX_NODES) {
    if ((target.master.mode === EditionMode.Node) && !target.master.ctrlKey &&
      !isCollide(target.master.allObjectByCollisionBox, { endPoint: target, startingPoint: target }, target)) {
      target.prevColor = COLOR_MAP[target.master.choosenColor];
      target.redraw();
      target.isSet = true;
      target.master.mapData.addNode(target);
    }
  } else {
    target.showError();
    console.error("La limite maximum de noeud a été atteinte (MAX " +
                  Visualizer.MAX_NODES + ")");
  }
  target.master.mode = oldMode;
}

function onNodeUp(event: FederatedPointerEvent) {
  if (!(event.target instanceof EditorNoeud)) return;
  const target: EditorNoeud = event.target;
  if (target.master.mode === EditionMode.Move) return;

  if (!target.master.edgeDragCreation) return;

  if (!(target.master.startingPoint !== undefined && target !== target.master.startingPoint)) {
    target.master.edgeDragCreation = false;
    return;
  }

  // Verifie que le noeud n'existe pas
  if (!target.isSet &&
    // Verifie que le nombre de noeud max est atteint ou qu'il y est collision
    // pour cancel la création
        (target.master.mapData.nodes.length === Visualizer.MAX_NODES ||
          isCollide(target.master.allObjectByCollisionBox, {
            endPoint: target,
            startingPoint: target,
          }, target))) {
    if (target.master.mapData.nodes.length === Visualizer.MAX_NODES) {
      target.showError();
      console.error("La limite maximum de noeud a été atteinte (MAX " +
                    Visualizer.MAX_NODES + ")");
    }
    target.redraw({ alpha: 0 });
    cancelEdgeCreation(target.master);
    return;
  }

  const showError = (a: EditorArete) => {
    a.showError();
    return false;
  };

  if (
  // Verifie que le noeud appuyé n'est pas le noeud de départ
    !(target.master.startingPoint !== target &&

    // Et vérifie que aucune des aretes qui partent du noeud arrive au même endroit (ca verifie que on met pas 2 fois la meme arete)
    target.connectedAretes.every(
      (a: EditorArete) => !(
        (a.startingPoint === target.master.startingPoint && a.endPoint === target)
        || (a.startingPoint === target && a.endPoint === target.master.startingPoint)
      ) || showError(a)) &&

    // Et vérifie que il n'y a pas de collision
    !isCollide(target.master.allObjectByCollisionBox,
      { endPoint: target, startingPoint: target.master.startingPoint },
      target.master.arete!))) {

    // Si on est ici ca veut dire qu'il y a eu l'insertion de la boite de collision
    // dans la liste des boites de collision du noeud insérer à cause du if au dessus
    if (!target.isSet) {
      const ind = target.master.allObjectByCollisionBox.findIndex(e => e.obj === target);
      if (ind !== -1) {
        target.master.allObjectByCollisionBox.splice(ind, 1);
      }
      target.redraw({ alpha: 0 });
    }
    cancelEdgeCreation(target.master);
    return;
  }

  // Si jamais la création de l'arete implique la création d'un noeud
  if (!target.isSet) {
    target.prevColor = COLOR_MAP[target.master.choosenColor];
    target.redraw();
    target.isSet = true;
    target.master.mapData.addNode(target);
  }

  const temp = target.master.arete!;
  temp.startingPoint = target.master.startingPoint;
  temp.endPoint = target;
  target.master.arete = new EditorArete(target.master);
  temp.prevColor = temp.strokeStyle.texture!;
  temp.redraw();
  temp.addEvents();
  target.connectedAretes.push(temp);
  target.master.startingPoint = undefined;
  target.master.edgeDragCreation = undefined;
}

function cancelEdgeCreation(masterRef: MasterType) {
  const ind = masterRef.startingPoint!.connectedAretes.indexOf(masterRef.arete!);
  if (ind !== -1) {
    masterRef.startingPoint!.connectedAretes.splice(ind, 1);
  }
  masterRef.startingPoint = undefined;
  const temp = masterRef.arete;
  masterRef.arete = new EditorArete(masterRef);
  masterRef.allAretes.removeChild(temp!);
  temp!.destroy();
  masterRef.edgeDragCreation = undefined;
}

function onWheel(event: FederatedWheelEvent) {
  if (!(event.target instanceof EditorNoeud)) return;
  const target: EditorNoeud = event.target;
  if (target.master.mode !== EditionMode.Node) return;

  if (!target.master.ctrlKey || !target.isSet) return;

  if (event.deltaY > 0) {
    target.gain = Math.max(target.gain - 1, Visualizer.GAIN_MIN);
  } else if (event.deltaY < 0) {
    target.gain = Math.min(target.gain + 1, Visualizer.GAIN_MAX);
  }

  target.gainText.text = target.gain;
}
