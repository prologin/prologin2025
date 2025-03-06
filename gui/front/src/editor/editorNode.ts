import { EditionMode, MasterType, WAITING_ERR_SEC, isCollide } from "./editor";
import { FederatedPointerEvent, FillInput, Graphics, Matrix, StrokeInput, Texture } from "pixi.js";
import { COLOR_MAP } from "../resources";
import { EditorArete } from "./editorArete";
import { Visualizer } from "../visualizer/visualizer";

export class EditorNode extends Graphics {

  isSet: boolean;

  connectedAretes: Array<EditorArete>;

  prevColor: Texture;

  master: MasterType;

  errorStroke: { nb: number, val: StrokeInput };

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
    this.master = master;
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
      .on("mouseup", onNodeUp, this);

    this
      .on("pointerupoutside", e => {
        if (e.target instanceof EditorNode) return;
        this.master.edgeDragCreation = this.master.edgeDragCreation ? false : undefined;
      });

    this.errorStroke = { nb: 0, val: { alpha: 1, color: 0xff0000, width: 10 } };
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
    this.circle(0, 0, Visualizer.nodeSpriteSize / 2);
    this.position.set(pos.x, pos.y);
    if (this.errorStroke.nb > 0)
      this.stroke(this.errorStroke.val);
    if (!rollBack) {
      this.fill(this.nodeDesign(COLOR_MAP[this.master.choosenColor]));
    } else {
      this.fill(this.nodeDesign(this.prevColor));
    }
    this.alpha = alpha ?? 1;
  }

  async showError() {
    this.errorStroke.nb += 1;
    this.stroke(this.errorStroke.val);
    await new Promise(r => setTimeout(r, WAITING_ERR_SEC * 1000));
    this.errorStroke.nb -= 1;
    if (this.errorStroke.nb === 0 && this.isSet) {
      this.redraw({ rollBack: true });
    }
  }
}

function onNodeOver(event: FederatedPointerEvent) {
  if (!(event.target instanceof EditorNode)) return;
  const target: EditorNode = event.target;

  if (target.master.nodeOver !== undefined && target.master.nodeOver !== target) {
    target.master.nodeOver.redraw({ alpha: 0 });
  }
  target.master.nodeOver = target;

  const oldMode = target.master.mode;
  if (target.master.shiftKey) {
    target.master.mode = EditionMode.Arete;
  }
  if (target.isSet) {
    if (target.master.mode === EditionMode.Node && target.fillStyle.texture !== COLOR_MAP[target.master.choosenColor]) {
      target.prevColor = target.fillStyle.texture!;
      target.redraw({ alpha: 0.5 });
    } else if (target.master.mode === EditionMode.Arete) {
      target.alpha = 0.5;
      if (target.master.startingPoint !== undefined) {
        target.master.arete!.clear();
        target.master.arete!.moveTo(target.master.startingPoint.x, target.master.startingPoint.y);
        target.master.arete!.lineTo(target.x, target.y);
        target.master.arete!.stroke(target.master.arete!.areteDesign(COLOR_MAP[target.master.choosenColor]));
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
      }
    }
  }
  target.master.mode = oldMode;
}


function onNodeOut(event: FederatedPointerEvent) {
  if (!(event.target instanceof EditorNode)) return;
  const target: EditorNode = event.target;

  target.master.nodeOver = undefined;
  const oldMode = target.master.mode;
  if (target.master.mode === EditionMode.Node) {
    target.redraw({ alpha: 1, rollBack: true });
  } else if (target.master.mode === EditionMode.Delete) {
    target.connectedAretes.forEach((e: Graphics) => e.alpha = 1);
  }
  if (target.isSet) {
    target.alpha = 1;
  } else {
    target.alpha = 0;
  }
  target.master.mode = oldMode;
}

function onNodeDown(event: FederatedPointerEvent) {
  if (!(event.target instanceof EditorNode) || event.button === 1) return;
  const target: EditorNode = event.target;

  const oldMode = target.master.mode;
  if (event.button === 2) {
    target.master.mode = EditionMode.Delete;
  } else if (target.master.shiftKey) {
    target.master.mode = EditionMode.Arete;
  }

  if (target.isSet) {
    if (target.master.edgeDragCreation === undefined) {
      target.master.edgeDragCreation = true;
    }
    if (target.master.mode === EditionMode.Node) {
      target.prevColor = target.fillStyle.texture!;
      target.alpha = 1;
    } else if (target.master.mode === EditionMode.Arete) {
      if (target.master.startingPoint === undefined) {
        target.master.startingPoint = target;
        target.master.arete = new EditorArete(target.master);
        target.connectedAretes.push(target.master.arete);
        target.master.allAretes.addChild(target.master.arete);
      } else if (target.master.startingPoint !== target
        && target.connectedAretes.every(
          (a: EditorArete) => !(
            (a.startingPoint === target.master.startingPoint && a.endPoint === target)
            || (a.startingPoint === target && a.endPoint === target.master.startingPoint)),
        ) && !isCollide(target.master.allObjectByCollisionBox,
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
      target.redraw({ alpha: 0.5 });
      target.master.allNodes.addChild(target);
      target.master.allSettedNodes.removeChild(target);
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
  } else {
    if ((target.master.mode === EditionMode.Node) &&
      !isCollide(target.master.allObjectByCollisionBox, { endPoint: target, startingPoint: target }, target)) {
      target.prevColor = COLOR_MAP[target.master.choosenColor];
      target.redraw();
      target.isSet = true;
      target.master.allSettedNodes.addChild(target);
      target.master.allNodes.removeChild(target);
    }
  }
  target.master.mode = oldMode;
}

function onNodeUp(event: FederatedPointerEvent) {
  if (!(event.target instanceof EditorNode)) return;
  const target: EditorNode = event.target;

  if (!target.master.edgeDragCreation) return;

  if (!(target.master.startingPoint !== undefined && target !== target.master.startingPoint)) {
    target.master.edgeDragCreation = false;
    return;
  }

  if (!(target.isSet || !isCollide(target.master.allObjectByCollisionBox, { endPoint: target, startingPoint: target }, target))) {
    cancelEdgeCreation(target.master);
    return;
  }

  // Verifie que le noeud appuyé n'est pas le noeud de départ
  if (!(target.master.startingPoint !== target
    &&

    // Et vérifie que aucune des aretes qui partent du noeud arrive au même endroit (ca verifie que on met pas 2 fois la meme arete)
    target.connectedAretes.every(
      (a: EditorArete) => !(
        (a.startingPoint === target.master.startingPoint && a.endPoint === target)
        || (a.startingPoint === target && a.endPoint === target.master.startingPoint)),
    ) &&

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
    }
    cancelEdgeCreation(target.master);
    return;
  }

  // Si jamais la création de l'arete implique la création d'un noeud
  if (!target.isSet) {
    target.prevColor = COLOR_MAP[target.master.choosenColor];
    target.redraw();
    target.isSet = true;
    target.master.allSettedNodes.addChild(target);
    target.master.allNodes.removeChild(target);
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
