import { Container, ContainerChild, FederatedPointerEvent, Graphics, Texture } from "pixi.js";
import { Arete } from "../visualizer/arete";
import { COLOR_MAP } from "../resources";
import { EditorArete } from "./editorArete";
import { EditorNode } from "./editorNode";
import { MapData } from "../visualizer/mapParser";
import { Noeud } from "../visualizer/noeud/noeud";
import { Vector2 } from "../utils/vector2";
import { Visualizer } from "../visualizer/visualizer";
import { app } from "../globals";

/* eslint-disable no-unused-vars */
export enum EditionMode {
  Node,
  Delete,
  Arete,
}
/* eslint-enable no-unused-vars */

export const WAITING_ERR_SEC = 1.25;

/**
 * Ce type représente tous les éléments dont a besoin chacun des objets.
 *
 * @property {boolean} shiftKey - Indique si shift est pressé.
 * @property {boolean | undefined} edgeDragCreation - Indique si l'arête est créée par drag
 * @property {EditionMode} mode - Indique le mode actuel
 * @property {EditorNode | undefined} nodeOver - Le noeud qui est survolé s'il y a
 * @property {EditorArete | undefined} areteOver - L'arête qui est survolé s'il y a
 * @property {number} choosenColor - L'index de la couleur choisie dans COLOR_MAP
 * @property {EditorNode | undefined} startingPoint - Le point d'origine de la création d'une arête
 * @property {EditorArete | undefined} arete - L'arête actuellement en création
 * @property {Container} allAretes - Container avec toutes les arêtes posées
 * @property {Container} allSettedNodes - Container avec toutes les nodes posées
 * @property {Container} allNodes - Container avec toutes les autres arêtes
 * @property {ObjectByCollision} allObjectByCollisionBox - Liste de tous les objets en fonction de leurs box de collision triés par leur plus petit x en ordre croissant
 */
export type MasterType = {
  shiftKey: boolean,
  edgeDragCreation: boolean | undefined,
  mode: EditionMode,
  nodeOver: EditorNode | undefined,
  areteOver: EditorArete | undefined,
  choosenColor: number,
  startingPoint: EditorNode | undefined,
  arete: EditorArete | undefined,
  allAretes: Container,
  allSettedNodes: Container,
  allNodes: Container,
  allObjectByCollisionBox: ObjectByCollision,
}

export type CollisionBox = { startingPoint: Graphics, endPoint: Graphics };

type ObjectByCollision = Array<{ src: Vector2, dst: Vector2, obj: EditorArete | EditorNode }>;

export class Editor extends Visualizer {

  opacity: number = 0.5;

  grid: Graphics | undefined;

  allAretesByRect: ObjectByCollision = [];

  allNodes: Container = new Container();

  allSettedNodes: Container = new Container();

  allAretes: Container = new Container();

  editionMenu: HTMLElement | null;

  colorMenu: HTMLElement | null;

  handleKey: ((_arg0: KeyboardEvent) => void) | undefined;

  master: MasterType;

  constructor() {
    super();
    this.master = {
      allAretes: this.allAretes,
      allObjectByCollisionBox: [],
      allNodes: this.allNodes,
      allSettedNodes: this.allSettedNodes,
      arete: undefined,
      areteOver: undefined,
      choosenColor: 0,
      edgeDragCreation: undefined,
      mode: EditionMode.Node,
      nodeOver: undefined,
      shiftKey: false,
      startingPoint: undefined,
    };
    this.editionMenu = document.getElementById("edition-menu");
    if (this.editionMenu !== null) {
      this.editionMenu.style.display = "";
    }
    this.colorMenu = document.getElementById("colors");
    if (this.colorMenu !== null) {
      this.colorMenu.style.display = "";
      for (let i: number = 0; i < this.colorMenu.children.length; i++) {
        const a = i;
        this.colorMenu.children[i].addEventListener("click", () => {
          this.master.choosenColor = a;
        });
      }
    }

    document.getElementById("nodeButton")
      ?.addEventListener("click", () => {
        this.master.mode = EditionMode.Node;
        if (this.allNodes !== undefined) {
          this.allNodes.zIndex = 1;
          this.allAretes.zIndex = 0;
        }
      });

    document.getElementById("trashButton")
      ?.addEventListener("click", () => {
        this.master.mode = EditionMode.Delete;
        if (this.allNodes !== undefined) {
          this.allNodes.zIndex = 0;
          this.allAretes.zIndex = 1;
        }
      });
    document.getElementById("areteButton")
      ?.addEventListener("click", () => {
        this.master.mode = EditionMode.Arete;
        if (this.allNodes !== undefined) {
          this.allNodes.zIndex = 0;
          this.allAretes.zIndex = 1;
        }
      });
  }

  override draw(): void {
    super.draw();

    this.grid = new Graphics();
    const gridSize = 50;
    const max = gridSize * Visualizer.nodeSpacing + Visualizer.nodeSpriteSize / 2;

    const padding: Vector2 = new Vector2(Visualizer.nodeSpacing / 2, Visualizer.nodeSpacing / 2);

    const tex: Texture = COLOR_MAP[this.master.choosenColor];
    for (let i = 0; i < gridSize; i++) {
      this.grid
        .moveTo(i * Visualizer.nodeSpacing + Visualizer.nodeSpacing / 2, 0)
        .lineTo(i * Visualizer.nodeSpacing + Visualizer.nodeSpacing / 2, max);
      this.grid
        .moveTo(0, i * Visualizer.nodeSpacing + Visualizer.nodeSpacing / 2)
        .lineTo(max, i * Visualizer.nodeSpacing + Visualizer.nodeSpacing / 2);

      for (let j = 0; j < gridSize; j++) {
        const node: EditorNode = new EditorNode(this.master, tex);
        node.position.set(i * Visualizer.nodeSpacing + padding.x, j * Visualizer.nodeSpacing + padding.y);
        this.allNodes.addChild(node);
      }
    }

    this.handleKey = (e) => {
      const last = this.master.shiftKey;
      if (e.shiftKey) {
        this.master.edgeDragCreation = undefined;
      }
      if (this.master.nodeOver && this.master.mode === EditionMode.Node) {
        if (this.master.nodeOver.isSet) {
          if (last !== e.shiftKey) {
            // Shift was held -> dynamic edge
            if (last) {
              if (this.master.nodeOver.prevColor !== COLOR_MAP[this.master.choosenColor]) {
                this.master.nodeOver.redraw({ alpha: 0.5 });
              } else {
                this.master.nodeOver.redraw({ alpha: 1 });
              }
            } else {
              this.master.nodeOver.redraw({ alpha: 0.5, rollBack: true });
            }
          }
        } else {
          if (last !== e.shiftKey) {
            if (last) {
              this.master.nodeOver.redraw({ alpha: 0.5 });
            } else {
              this.master.nodeOver.alpha = 0;
            }
          }
        }
      }

      switch (e.key) {
        case "q":
        case "a":
          this.master.mode = EditionMode.Node;
          break;
        case "e":
          this.master.mode = EditionMode.Arete;
          break;
        case "d":
          this.master.mode = EditionMode.Delete;
          break;
      }

      this.master.shiftKey = e.shiftKey;
      const a: number = parseInt(e.key) - 1;
      if (0 <= a && a < COLOR_MAP.length) {
        this.master.choosenColor = a;
        // Handle the overred node color changing with key 1-7
        if (this.master.nodeOver && this.master.mode === EditionMode.Node) {
          const actualTex = this.master.nodeOver.prevColor;
          if (this.master.nodeOver.isSet) {
            if (actualTex !== COLOR_MAP[a]) {
              this.master.nodeOver.redraw({ alpha: 0.5 });
            } else {
              this.master.nodeOver.redraw({ alpha: 1 });
            }
          } else {
            this.master.nodeOver.redraw({ alpha: 0.5 });
          }
        }

        // Handle the overred edge color changin with key 1-7
        if (this.master.areteOver && this.master.mode === EditionMode.Arete) {
          const actualTex = this.master.areteOver.prevColor;
          if (actualTex !== COLOR_MAP[a]) {
            this.master.areteOver.redraw({ alpha: 0.5 });
          } else {
            this.master.areteOver.redraw({ alpha: 1 });
          }
        }
      }
    };

    app.stage.hitArea = app.screen;
    app.stage.eventMode = "dynamic";
    app.stage.addEventListener("mousemove", mouseMove);
    app.stage.addEventListener("rightclick", mouseClick);
    document.addEventListener("keydown", this.handleKey);
    document.addEventListener("keyup", this.handleKey);


    this.container.addChild(this.allAretes);
    this.container.addChild(this.allNodes);
    this.container.addChild(this.allSettedNodes);
    this.allSettedNodes.zIndex = 2;
    this.allNodes.zIndex = 1;
    this.allAretes.zIndex = 0;


    // TODO: Add opacity slider
    this.grid.stroke({ alpha: this.opacity, color: 0xffffff });
    this.grid.zIndex = -1;
    this.container.addChild(this.grid);

    const container = this.container;
    const masterRef = this.master;

    function mouseMove(event: FederatedPointerEvent) {
      if (masterRef.startingPoint !== undefined) {
        if (masterRef.mode === EditionMode.Arete || masterRef.shiftKey) {
          if (!masterRef.nodeOver || !masterRef.nodeOver.isSet && !masterRef.edgeDragCreation) {
            masterRef.arete!.clear();
            masterRef.arete!.moveTo(masterRef.startingPoint?.x, masterRef.startingPoint?.y);
            const t = event.getLocalPosition(container);
            masterRef.arete!.lineTo(t.x, t.y);
            masterRef.arete!.stroke(masterRef.arete?.areteDesign(COLOR_MAP[masterRef.choosenColor]));
          }
        } else {
          const ind = masterRef.startingPoint!.connectedAretes.indexOf(masterRef.arete!);
          if (ind !== -1) {
            masterRef.startingPoint!.connectedAretes.splice(ind, 1);
          }
          masterRef.startingPoint = undefined;
          const temp = masterRef.arete;
          masterRef.arete = new EditorArete(masterRef);
          masterRef.allAretes.removeChild(temp!);
          temp!.destroy();
        }
      }
    }

    function mouseClick() {
      if (masterRef.startingPoint !== undefined && masterRef.mode === EditionMode.Arete) {
        const ind = masterRef.startingPoint!.connectedAretes.indexOf(masterRef.arete!);
        if (ind !== -1) {
          masterRef.startingPoint!.connectedAretes.splice(ind, 1);
        }
        masterRef.startingPoint = undefined;
        const temp = masterRef.arete;
        masterRef.arete = new EditorArete(masterRef);
        masterRef.allAretes.removeChild(temp!);
        temp!.destroy();
      }
    }
  }

  override hide(): void {
    super.hide();
    app.stage.removeListener("mousemove");
    app.stage.removeListener("rightclick");
    document.removeEventListener("keyup", this.handleKey!);
    document.removeEventListener("keydown", this.handleKey!);
    if (this.grid !== undefined) {
      this.grid.destroy();
      this.grid = undefined;
    }
    if (this.allNodes !== undefined) {
      this.allNodes.destroy();
    }
    if (this.allAretes !== undefined) {
      this.allAretes.destroy();
    }
    if (this.editionMenu != null) {
      this.editionMenu.style.display = "none";
    }
    if (this.colorMenu !== null) {
      this.colorMenu.style.display = "none";
    }
  }

  exporter(): MapData | undefined {
    if (this.allSettedNodes !== undefined && this.allAretes !== undefined) {
      const nodes: Array<Noeud> = [];
      const edges: Array<Arete> = [];
      let width: number = 0;
      let height: number = 0;

      let minX: number | null = null;
      let maxX: number | null = null;
      let minY: number | null = null;
      let maxY: number | null = null;

      let id = 0;
      this.allSettedNodes.children.forEach((child: ContainerChild) => {
        if (child instanceof Graphics) {
          const graphChild: Graphics = child;
          nodes.push(new Noeud(
            id++, // id
            (graphChild.x - Visualizer.nodeSpacing / 2) / Visualizer.nodeSpacing, // x
            (graphChild.y - Visualizer.nodeSpacing / 2) / Visualizer.nodeSpacing, // y
            0, // gain
            COLOR_MAP.indexOf(graphChild?.fillStyle.texture ?? COLOR_MAP[0]), // couleur
          ));
          minX = minX != null ? Math.min(nodes[id - 1].position.x, minX) : nodes[id - 1].position.x;
          maxX = maxX != null ? Math.max(nodes[id - 1].position.x, maxX) : nodes[id - 1].position.x;
          minY = minY != null ? Math.min(nodes[id - 1].position.y, minY) : nodes[id - 1].position.y;
          maxY = maxY != null ? Math.max(nodes[id - 1].position.y, maxY) : nodes[id - 1].position.y;
        }
      });
      width = maxX! - minX!;
      height = maxY! - minY!;

      nodes.forEach(node => {
        node.position.y = height! - node.position.y;
        minY = minY != null ? Math.min(node.position.y, minY) : node.position.y;
        maxY = maxY != null ? Math.max(node.position.y, maxY) : node.position.y;
      });


      id = 0;
      this.allAretes.children.forEach((child: ContainerChild) => {
        if (child instanceof EditorArete) {
          const graphChild: EditorArete = child;
          edges.push(new Arete(
            id++, //id
            nodes[this.allSettedNodes.children.indexOf(graphChild.startingPoint!)], // debut
            nodes[this.allSettedNodes.children.indexOf(graphChild.endPoint!)], // fin
            COLOR_MAP.indexOf(graphChild?.strokeStyle.texture ?? COLOR_MAP[0]), // couleur
          ));
        }
      });
      return {
        edges,
        height,
        invalidEdges: [],
        minX: minX ?? 0,
        minY: minY ?? 1,
        nodes,
        width,
      };
    }
  };
}


// Get chatGPT (orientation - onSegment - isEndpoint - doProperlyIntersect)
// Fonction auxiliaire de isCollide
/**
 * Determines the orientation of the triplet (p, q, r).
 * 
 * @param p - The first point represented as a `Graphics` object.
 * @param q - The second point represented as a `Graphics` object.
 * @param r - The third point represented as a `Graphics` object.
 * @returns {number} - Returns:
 *  - `0` if the points are collinear,
 *  - `1` if the points are in a clockwise orientation,
 *  - `2` if the points are in a counterclockwise orientation.
 */
function orientation(p: Graphics, q: Graphics, r: Graphics) {
  const val = (q.y - p.y) * (r.x - q.x) - (q.x - p.x) * (r.y - q.y);
  if (val === 0) return 0; // Collinear
  return (val > 0) ? 1 : 2; // 1 = CW, 2 = CCW
}

/**
 * Determines if point `q` lies on the line segment `pr`.
 *
 * @param p - The starting point of the line segment.
 * @param q - The point to check.
 * @param r - The ending point of the line segment.
 * @returns `true` if `q` lies on the line segment `pr`, otherwise `false`.
 */
function onSegment(p: Graphics, q: Graphics, r: Graphics) {
  return (
    Math.min(p.x, r.x) < q.x && q.x < Math.max(p.x, r.x) &&
    Math.min(p.y, r.y) < q.y && q.y < Math.max(p.y, r.y)
  );
}

/**
 * Determines if any endpoint of the first line segment is exactly on an endpoint of the second line segment.
 *
 * @param p1 - The starting point of the first line segment.
 * @param q1 - The ending point of the first line segment.
 * @param p2 - The starting point of the second line segment.
 * @param q2 - The ending point of the second line segment.
 * @returns `true` if any endpoint of the first line segment is exactly on an endpoint of the second line segment, otherwise `false`.
 */
function isEndpoint(p1: Graphics, q1: Graphics, p2: Graphics, q2: Graphics): boolean {
  // Check if any endpoint of segment A is exactly on an endpoint of segment B
  return (
    (p1.x === p2.x && p1.y === p2.y) ||
    (p1.x === q2.x && p1.y === q2.y) ||
    (q1.x === p2.x && q1.y === p2.y) ||
    (q1.x === q2.x && q1.y === q2.y)
  );
}

/**
 * Fonction auxiliaire de isCollide
 *
 * @param {Graphics} p1 - [Un point]
 * @param {Graphics} q1 - [Un point]
 * @param {Graphics} p2 - [Un point]
 * @param {Graphics} q2 - [Un point]
 * @returns {boolean} [True s'il y a collision, false sinon]
 */
function doProperlyIntersect(p1: Graphics, q1: Graphics, p2: Graphics, q2: Graphics): boolean {
  const o1 = orientation(p1, q1, p2);
  const o2 = orientation(p1, q1, q2);
  const o3 = orientation(p2, q2, p1);
  const o4 = orientation(p2, q2, q1);

  // General intersection case
  if (o1 !== o2 && o3 !== o4) {
    if (!isEndpoint(p1, q1, p2, q2)) {
      return true;
    }
  }

  // Special case: Collinear points lying on the segment (excluding endpoints)
  if (o1 === 0 && onSegment(p1, p2, q1)) return true;
  if (o2 === 0 && onSegment(p1, q2, q1)) return true;
  if (o3 === 0 && onSegment(p2, p1, q2)) return true;
  if (o4 === 0 && onSegment(p2, q1, q2)) return true;

  return false; // No valid intersection
}

/**
 * Verifie si la boite de collision recontre une autre boite de la liste. Si
 * la fonction renvoie true, alors, elle ajoute la boite de collision ainsi que
 * son objet associé à la liste donné en paramètre
 *
 * @param {ObjectByCollision} allObjByColl - [La liste des objs par collision]
 * @param {CollisionBox} collisionBox - [La boite de collision qui veut être inséré]
 * @param {EditorArete | EditorNode} obj - [L'objet qui veut être inséré]
 * @returns {boolean} [True si l'insertion est possible, false sinon]
 */
export function isCollide(allObjByColl: ObjectByCollision, collisionBox: CollisionBox, obj: EditorArete | EditorNode): boolean {
  let xSrc: number = collisionBox.startingPoint.x;
  let ySrc: number = collisionBox.startingPoint.y;
  let xDst: number = collisionBox.endPoint.x;
  let yDst: number = collisionBox.endPoint.y;

  if (xSrc > xDst) {
    [xSrc, xDst] = [xDst, xSrc];
  }
  if (ySrc > yDst) {
    [ySrc, yDst] = [yDst, ySrc];
  }

  const toCheck: Array<EditorArete | EditorNode> = [];
  let futurIndex = 0;
  let collision = false;
  for (let i = 0; i < allObjByColl.length &&
    allObjByColl[i].src.x <= xDst; i++) {

    // si A---B--A---B
    if (allObjByColl[i].src.x === allObjByColl[i].dst.x &&
      xSrc === xDst && allObjByColl[i].src.x === xSrc &&
      ySrc < allObjByColl[i].dst.y &&
      allObjByColl[i].src.y < yDst) {
      if (allObjByColl[i].obj instanceof EditorArete) {
        (allObjByColl[i].obj as EditorArete).startingPoint!.showError();
        (allObjByColl[i].obj as EditorArete).endPoint!.showError();
      }
      allObjByColl[i].obj.showError();
      collision = true;
    }

    // si A---B--A---B en vertical
    if (allObjByColl[i].src.y === allObjByColl[i].dst.y &&
      ySrc === yDst && allObjByColl[i].src.y === ySrc &&
      xSrc < allObjByColl[i].dst.x &&
      allObjByColl[i].src.x < xDst) {
      if (allObjByColl[i].obj instanceof EditorArete) {
        (allObjByColl[i].obj as EditorArete).startingPoint!.showError();
        (allObjByColl[i].obj as EditorArete).endPoint!.showError();
      }
      allObjByColl[i].obj.showError();
      collision = true;
    }

    if (allObjByColl[i].src.x < xSrc) {
      futurIndex++;
    }

    if (xSrc <= allObjByColl[i].dst.x &&
      ySrc <= allObjByColl[i].dst.y &&
      allObjByColl[i].src.y <= yDst) {
      toCheck.push(allObjByColl[i].obj);
    }
  }

  let j = 0;

  while (j < toCheck.length) {
    let currentColision = false;
    if (toCheck[j] instanceof EditorArete) {
      currentColision = doProperlyIntersect(
        collisionBox.startingPoint, collisionBox.endPoint,
        (toCheck[j] as EditorArete).startingPoint!, (toCheck[j] as EditorArete).endPoint!,
      );
    } else {
      currentColision = doProperlyIntersect(collisionBox.startingPoint, collisionBox.endPoint, toCheck[j], toCheck[j]);
    }

    if (currentColision) {
      if (toCheck[j] instanceof EditorArete) {
        (toCheck[j] as EditorArete).startingPoint!.showError();
        (toCheck[j] as EditorArete).endPoint!.showError();
      }
      toCheck[j].showError();
    }

    collision ||= currentColision;
    j++;
  }

  if (!collision) {
    allObjByColl.splice(futurIndex, 0, {
      dst: new Vector2(xDst, yDst),
      obj,
      src: new Vector2(xSrc, ySrc),
    });
  }

  return collision;
}
