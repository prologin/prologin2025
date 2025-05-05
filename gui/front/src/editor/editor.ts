import { Container, ContainerChild, FederatedPointerEvent, Graphics } from "pixi.js";
import { Arete } from "../data/arete";
import { COLOR_MAP } from "../resources";
import { EditorArete } from "./editorArete";
import { EditorNoeud } from "./editorNoeud";
import { MapData } from "../data/mapData";
import { Noeud } from "../data/noeud/noeud";
import TOML from "toml";
import { Vector2 } from "../utils/vector2";
import { Visualizer } from "../visualizer/visualizer";
import { app } from "../globals";

/* eslint-disable no-unused-vars */
export enum EditionMode {
  Node,
  Delete,
  Arete,
  Move,
}
/* eslint-enable no-unused-vars */

export const WAITING_ERR_SEC = 1.25;

export type MasterType = {
  /** Indique si shift est pressé. */
  shiftKey: boolean,
  /** Indique si ctrl est pressé. */
  ctrlKey: boolean,
  /** Indique si l'arête est créée par drag */
  edgeDragCreation: boolean | undefined,
  /** Indique le mode actuel */
  mode: EditionMode,
  /** Le noeud qui est survolé s'il y a */
  nodeOver: EditorNoeud | undefined,
  /** L'arête qui est survolé s'il y a */
  areteOver: EditorArete | undefined,
  /** L'index de la couleur choisie dans COLOR_MAP */
  choosenColor: number,
  /** Le point d'origine de la création d'une arête */
  startingPoint: EditorNoeud | undefined,
  /** L'arête actuellement en création */
  arete: EditorArete | undefined,
  /** Container avec toutes les arêtes posées */
  allAretes: Container,
  /** Container avec toutes les nodes posées */
  allSettedNodes: Container,
  /** Liste de tous les objets en fonction de leurs box de collision triés par leur plus petit x en ordre croissant */
  allObjectByCollisionBox: ObjectByCollision,
  /** Toutes les données relative a la map */
  mapData: MapData,
  /** Tous les textes en rapport avec le gain */
  gainTexts: Container
}

export type CollisionBox = { startingPoint: Graphics, endPoint: Graphics };

type ObjectByCollision = Array<{ src: Vector2, dst: Vector2, obj: EditorArete | EditorNoeud }>;

export class Editor extends Visualizer {

  opacity: number = 0.5;

  allAretesByRect: ObjectByCollision = [];

  grid: Graphics = new Graphics({ zIndex: -1 });

  allAretes: Container = new Container({ zIndex: 0 });

  allSettedNodes: Container = new Container({ zIndex: 1 });

  gainTexts: Container = new Container({ alpha: 0.4, zIndex: 2 });

  editionMenu: HTMLElement | null;

  colorMenu: HTMLElement | null;

  handleKey: ((_arg0: KeyboardEvent, _arg1: boolean) => void) | undefined;

  callHandleKeyUp: ((_arg0: KeyboardEvent) => void) | undefined;
  callHandleKeyDown: ((_arg0: KeyboardEvent) => void) | undefined;

  master: MasterType;

  constructor(file?: string) {

    let content;
    if (file !== undefined) {
      content = TOML.parse(file);
    } else {
      content = undefined;
    }
    super(content ?? new MapData([], [], [], 0, 0, 0, 0)); // TODO: Use the map

    this.master = {
      allAretes: this.allAretes,
      allObjectByCollisionBox: [],
      allSettedNodes: this.allSettedNodes,
      arete: undefined,
      areteOver: undefined,
      choosenColor: 0,
      ctrlKey: false,
      edgeDragCreation: undefined,
      gainTexts: this.gainTexts,
      mapData: this.mapData,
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
          this.colorMenu?.children[this.master.choosenColor].classList
            .toggle("colorSelected");
          this.master.choosenColor = a;
          this.colorMenu?.children[this.master.choosenColor].classList
            .toggle("colorSelected");
        });
      }
      this.colorMenu?.children[0].classList.toggle("colorSelected");
    }


    this.toggleButton();
    document.getElementById("nodeButton")
      ?.addEventListener("click", () => {
        this.toggleButton();
        this.master.mode = EditionMode.Node;
        this.toggleButton();
      });

    document.getElementById("trashButton")
      ?.addEventListener("click", () => {
        this.toggleButton();
        this.master.mode = EditionMode.Delete;
        this.toggleButton();
      });
    document.getElementById("areteButton")
      ?.addEventListener("click", () => {
        this.toggleButton();
        this.master.mode = EditionMode.Arete;
        this.toggleButton();
      });
    document.getElementById("moveButton")
      ?.addEventListener("click", () => {
        this.toggleButton();
        this.master.mode = EditionMode.Move;
        this.toggleButton();
      });

    document.getElementById("exportButton")
      ?.addEventListener("click", () => {
        const map = this.exporter();
        if (map === undefined) return;
        let s = "[Carte]\nNoeuds = \"\"\"\n";
        const nodes = map.nodes;
        for (var no of nodes) {
          s += no.getCouleur() + " " +
               no.getPosition().x + " " +
               no.getPosition().y + " " +
               no.getGain() + "\n";
        }
        s+= "\"\"\"\n";

        const edges = map.edges;
        s += "Aretes = \"\"\"\n";
        for (var ed of edges) {
          s += ed.getCouleur() + " " +
               ed.getDebut().getId() + " " +
               ed.getFin().getId() + "\n";
        }
        s+= "\"\"\"";
        console.log(s);
      });

    this.allowMove = () => {
      return this.master.mode === EditionMode.Move ||
      (this.master.nodeOver === undefined &&
        this.master.areteOver === undefined &&
        (!this.master.shiftKey || this.master.mode !== EditionMode.Node) &&
        (this.master.mode !== EditionMode.Arete || this.master.startingPoint === undefined));
    };

    this.allowScroll = () => {
      return this.master.mode === EditionMode.Move ||
        (!this.master.shiftKey &&
         !this.master.ctrlKey);
    };
  }

  toggleButton() {
    switch (this.master.mode) {
      case EditionMode.Arete:
        document.getElementById("areteButton")?.classList.toggle("buttonSelected");
        break;
      case EditionMode.Delete:
        document.getElementById("trashButton")?.classList.toggle("buttonSelected");
        break;
      case EditionMode.Move:
        document.getElementById("moveButton")?.classList.toggle("buttonSelected");
        break;
      case EditionMode.Node:
        document.getElementById("nodeButton")?.classList.toggle("buttonSelected");
        break;
    }
  }

  override draw(): void {
    super.draw();

    // Gestion du dessin de la grille.
    const max = Visualizer.DIM_MAX * Visualizer.nodeSpacing + Visualizer.nodeSpriteSize;
    const min = Visualizer.DIM_MIN * Visualizer.nodeSpacing + Visualizer.nodeSpriteSize / 2;

    for (let i = Visualizer.DIM_MIN; i <= Visualizer.DIM_MAX; i++) {
      this.grid
        .moveTo(i * Visualizer.nodeSpacing + Visualizer.nodeSpacing / 2, min)
        .lineTo(i * Visualizer.nodeSpacing + Visualizer.nodeSpacing / 2, max)
        .moveTo(min, i * Visualizer.nodeSpacing + Visualizer.nodeSpacing / 2)
        .lineTo(max, i * Visualizer.nodeSpacing + Visualizer.nodeSpacing / 2);
    }
    this.grid.stroke({ alpha: this.opacity, color: 0xffffff });

    // Gestion des raccourcis clavier
    this.handleKey = (e, up) => {
      // Shift
      const lastShift = this.master.shiftKey;
      if (e.shiftKey) {
        this.master.edgeDragCreation = undefined;
      }
      if (this.master.nodeOver && this.master.mode === EditionMode.Node) {
        if (this.master.nodeOver.isSet) {
          if (lastShift !== e.shiftKey) {
            // Shift was held -> dynamic edge
            if (lastShift) {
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
          if (lastShift !== e.shiftKey) {
            if (lastShift) {
              this.master.nodeOver.redraw({ alpha: 0.5 });
            } else {
              this.master.nodeOver.redraw({ alpha: 0 });
            }
          }
        }
      }
      this.master.shiftKey = e.shiftKey;

      // Ctrl
      const lastCtrl = this.master.ctrlKey;
      if (lastCtrl !== e.ctrlKey) {
        if (this.master.gainTexts.alpha === 1) {
          this.master.gainTexts.alpha = 0.4;
        } else {
          this.master.gainTexts.alpha = 1;
        }
        if (this.master.nodeOver !== undefined && !this.master.nodeOver.isSet) {
          if (lastCtrl) {
            this.master.nodeOver.redraw({ alpha: 0.5 });
          } else {
            this.master.nodeOver.redraw({ alpha: 0 });
          }
        }
      }

      this.master.ctrlKey = e.ctrlKey;

      // Les lettres
      const lastMode  = this.master.mode;
      if (lastMode === EditionMode.Delete && e.key !== "s" && this.master.nodeOver) {
        this.master.nodeOver.connectedAretes.forEach(a => a.alpha = 1);
      }
      this.toggleButton();
      switch (e.key) {
        case "e":
          this.master.mode = EditionMode.Node;
          if (lastMode !== EditionMode.Node) {
            if (this.master.nodeOver !== undefined) {
              if (!this.master.nodeOver.isSet || this.master.nodeOver.fillStyle.texture !== COLOR_MAP[this.master.choosenColor]) {
                this.master.nodeOver.prevColor = this.master.nodeOver.fillStyle.texture!;
                this.master.nodeOver.redraw({ alpha: 0.5 });
              } else {
                this.master.nodeOver.redraw({ alpha: 1 });
              }
            }
            if (this.master.areteOver !== undefined) {
              this.master.areteOver.redraw({ alpha: 1, rollBack: true });
            }
          }
          break;
        case "c":
          this.master.mode = EditionMode.Arete;
          if (lastMode !== EditionMode.Arete) {
            if (this.master.areteOver !== undefined) {
              if (this.master.areteOver.strokeStyle.texture! !== COLOR_MAP[this.master.choosenColor]) {
                this.master.areteOver.prevColor = this.master.areteOver.strokeStyle.texture!;
                this.master.areteOver.redraw({ alpha: 0.5 });
              } else {
                this.master.areteOver.redraw({ alpha: 1 });
              }
            }
            if (this.master.nodeOver !== undefined) {
              if (this.master.nodeOver.isSet) {
                this.master.nodeOver.redraw({ alpha: 0.5, rollBack: true });
              } else {
                this.master.nodeOver.redraw({ alpha: 0 });
              }
            }
          }
          break;
        case "s":
          this.master.mode = EditionMode.Delete;
          if (this.master.nodeOver !== undefined) {
            this.master.nodeOver.connectedAretes.forEach(a => a.alpha = 0.5);
            if (this.master.nodeOver.isSet) {
              this.master.nodeOver.redraw({ alpha: 0.5, rollBack: true });
            } else {
              this.master.nodeOver.redraw({ alpha: 0 });
            }
          }
          if (this.master.areteOver !== undefined) {
            this.master.areteOver.redraw({ alpha: 0.5, rollBack: true });
          }
          break;
        case "d":
          this.master.mode = EditionMode.Move;
          if (this.master.nodeOver !== undefined) {
            if (this.master.nodeOver.isSet) {
              this.master.nodeOver.redraw({ alpha: 1, rollBack: true });
            } else {
              this.master.nodeOver.redraw({ alpha: 0 });
            }
          }
          if (this.master.areteOver !== undefined) {
            this.master.areteOver.redraw({ alpha: 1, rollBack: true });
          }
      }
      this.toggleButton();

      if (this.master.ctrlKey && this.master.nodeOver !== undefined) {
        if (up) return;
        if (e.key === "Backspace") {
          if (this.master.nodeOver.gain > 0) {
            this.master.nodeOver.gain =
              Math.floor(this.master.nodeOver.gain / 10);
          } else if (this.master.nodeOver.gain < 0) {
            this.master.nodeOver.gain =
              Math.ceil(this.master.nodeOver.gain / 10);
          }
          this.master.nodeOver.refreshGain();
          return;
        }

        const num = parseInt(e.key);
        if (0 <= num && num <= 9) {
          if (Math.abs(this.master.nodeOver.gain) === 100) {
            this.master.nodeOver.gain = 0;
          }
          if (this.master.nodeOver.gain >= 0) {
            this.master.nodeOver.gain =
              Math.min(this.master.nodeOver.gain * 10 + num, 100);
          } else {
            this.master.nodeOver.gain =
              Math.max(this.master.nodeOver.gain * 10 - num, -100);
          }
        }
        if (e.key === "-") {
          this.master.nodeOver.gain *= -1;
        }
        this.master.nodeOver.refreshGain();
        return;
      }

      // Les chiffres pour les changements de couleur
      let a: number;
      if (48 <= e.keyCode && e.keyCode < 58) {
        a = e.keyCode - 48;
      } else {
        a = parseInt(e.key);
      }
      if (0 <= a && a < COLOR_MAP.length) {
          this.colorMenu?.children[this.master.choosenColor].classList
            .toggle("colorSelected");
          this.master.choosenColor = a;
          this.colorMenu?.children[this.master.choosenColor].classList
            .toggle("colorSelected");
        // Gestion du changement de couleur pour le noeud survolé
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

        // Gestion du changement de couleur pour l'arete survolé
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

    this.callHandleKeyDown = (e) => this.handleKey!(e, false);
    this.callHandleKeyUp = (e) => this.handleKey!(e, true);

    // Ajout des events sur l'app
    app.stage.hitArea = app.screen;
    app.stage.eventMode = "dynamic";
    app.stage.addEventListener("mousemove", mouseMove);
    app.stage.addEventListener("rightclick", mouseClick);
    document.addEventListener("keydown", this.callHandleKeyDown);
    document.addEventListener("keyup", this.callHandleKeyUp);


    // Ajout de elements sur l'app
    this.container.addChild(this.allAretes);
    this.container.addChild(this.allSettedNodes);
    this.container.addChild(this.gainTexts);
    this.container.addChild(this.grid);


    const container = this.container;
    const masterRef = this.master;

    function mouseMove(event: FederatedPointerEvent) {
      var pt = event.getLocalPosition(container);
      var nOver = masterRef.nodeOver;
      if (nOver) {
        var dx = pt.x - nOver.x;
        var dy = pt.y - nOver.y;
        if ((dx * dx + dy * dy) > ((Visualizer.nodeSpriteSize / 2) * (Visualizer.nodeSpriteSize / 2))) {
          masterRef.nodeOver = undefined;
          if (!nOver.isSet) {
            masterRef.allSettedNodes.removeChild(nOver);
            nOver.redraw({ alpha: 0 });
            nOver.destroy();
          }
        }
      }

      const cirX = Math.round((pt.x - Visualizer.nodeSpacing / 2) / Visualizer.nodeSpacing) * Visualizer.nodeSpacing + Visualizer.nodeSpacing / 2;
      const cirY = Math.round((pt.y - Visualizer.nodeSpacing / 2) / Visualizer.nodeSpacing) * Visualizer.nodeSpacing + Visualizer.nodeSpacing / 2;
      var dx = pt.x - cirX;
      var dy = pt.y - cirY;
      if ((dx * dx + dy * dy) <= ((Visualizer.nodeSpriteSize / 2) * (Visualizer.nodeSpriteSize / 2))) {
        if (masterRef.mapData.getNode(cirX, cirY) !== undefined) {
          masterRef.nodeOver = masterRef.mapData.getNode(cirX, cirY) as EditorNoeud;
        }
        if (masterRef.mode === EditionMode.Node && (!masterRef.shiftKey || masterRef.edgeDragCreation) && !masterRef.ctrlKey) {
          if (masterRef.nodeOver === undefined) {
            var target = new EditorNoeud(masterRef, COLOR_MAP[masterRef.choosenColor]);
            target.setPosition(cirX, cirY);
            masterRef.nodeOver = target;
            masterRef.allSettedNodes.addChild(target);
            target.prevColor = target.fillStyle.texture!;
            target.redraw({ alpha: 0.5 });
          }
        } else if (masterRef.edgeDragCreation) {
          //target.prevColor = target.fillStyle.texture!;
          //target.redraw({ alpha: 0.5 });
          if (masterRef.startingPoint !== undefined) {
            //target.master.arete!.clear();
            //target.master.arete!.moveTo(target.master.startingPoint.x, target.master.startingPoint.y);
            //target.master.arete!.lineTo(target.x, target.y);
            //target.master.arete!.stroke(target.master.arete!.areteDesign(COLOR_MAP[target.master.choosenColor]));
          }
        }
      }

      // Est ce que une arete est entrain d'être créée ?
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
    document.removeEventListener("keyup", this.callHandleKeyUp!);
    document.removeEventListener("keydown", this.callHandleKeyDown!);
    if (this.grid !== undefined) {
      this.grid.destroy();
    }
    if (this.allAretes !== undefined) {
      this.allAretes.destroy();
    }
    if (this.editionMenu !== null) {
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
        if (child instanceof EditorNoeud) {
          const graphChild: EditorNoeud = child;
          if (graphChild.isSet) {
            nodes.push(new Noeud(
              id++, // id
              (graphChild.x - Visualizer.nodeSpacing / 2) / Visualizer.nodeSpacing, // x
              (graphChild.y - Visualizer.nodeSpacing / 2) / Visualizer.nodeSpacing, // y
              graphChild.getGain(), // gain
              graphChild.getCouleur(), // couleur
            ));
            minX = minX != null ? Math.min(nodes[id - 1].position.x, minX) : nodes[id - 1].position.x;
            maxX = maxX != null ? Math.max(nodes[id - 1].position.x, maxX) : nodes[id - 1].position.x;
            minY = minY != null ? Math.min(nodes[id - 1].position.y, minY) : nodes[id - 1].position.y;
            maxY = maxY != null ? Math.max(nodes[id - 1].position.y, maxY) : nodes[id - 1].position.y;
          }
        }
      });
      width = maxX! - minX!;
      height = maxY! - minY!;
      minY = null;
      maxY = null;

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
      return new MapData(nodes, edges, [], width, height, minX!, minY!);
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
function orientation(p: Graphics, q: Graphics, r: Graphics): number {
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
 * @returns {boolean} `true` if `q` lies on the line segment `pr`, otherwise `false`.
 */
function onSegment(p: Graphics, q: Graphics, r: Graphics): boolean {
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
 * @returns {boolean} `true` if any endpoint of the first line segment is exactly on an endpoint of the second line segment, otherwise `false`.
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
 * @param {EditorArete | EditorNoeud} obj - [L'objet qui veut être inséré]
 * @returns {boolean} [True si l'insertion est possible, false sinon]
 */
export function isCollide(allObjByColl: ObjectByCollision, collisionBox: CollisionBox, obj: EditorArete | EditorNoeud): boolean {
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

  const toCheck: Array<EditorArete | EditorNoeud> = [];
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
