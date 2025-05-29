import { Container, ContainerChild, FederatedPointerEvent, Graphics, Texture } from "pixi.js";
import { addListeners, removeListeners } from "./editorListeners";
import { Arete } from "../data/arete";
import { COLOR_MAP } from "../resources";
import { EditorArete } from "./editorArete";
import { EditorNoeud } from "./editorNoeud";
import { IArete } from "../data/iArete";
import { INoeud } from "../data/iNoeud";
import { MapData } from "../data/mapData";
import { Noeud } from "../data/noeud/noeud";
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
  /** Container avec toutes les affichages d'erreur */
  errorContainer: Container,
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

const nodeStats = document.getElementById("nodeStats")!;
const edgeStats = document.getElementById("edgeStats")!;

export class Editor extends Visualizer {

  static mapSaved: string | undefined;

  opacity: number = 0.5;

  allAretesByRect: ObjectByCollision = [];

  grid: Graphics = new Graphics({ zIndex: -2 });

  errorContainer: Container = new Container({ zIndex: -1 });

  allAretes: Container = new Container({ zIndex: 0 });

  allSettedNodes: Container = new Container({ zIndex: 1 });

  gainTexts: Container = new Container({ alpha: 0.4, zIndex: 2 });

  editionMenu: HTMLElement = document.getElementById("edition-menu")!;

  colorMenu: HTMLElement = document.getElementById("colors")!;

  editionTools: HTMLElement = document.getElementById("edition-tools")!;

  callHandleKeyUp: ((_arg0: KeyboardEvent) => void) | undefined;
  callHandleKeyDown: ((_arg0: KeyboardEvent) => void) | undefined;

  master: MasterType;

  constructor(map?: MapData, mode?: EditionMode) {

    super(map ?? new MapData([], [], [], 0, 0, 0, 0));

    this.master = {
      allAretes: this.allAretes,
      allObjectByCollisionBox: [],
      allSettedNodes: this.allSettedNodes,
      arete: undefined,
      areteOver: undefined,
      choosenColor: 0,
      ctrlKey: false,
      edgeDragCreation: undefined,
      errorContainer: this.errorContainer,
      gainTexts: this.gainTexts,
      mapData: this.mapData,
      mode: mode ?? EditionMode.Node,
      nodeOver: undefined,
      shiftKey: false,
      startingPoint: undefined,
    };

    const newNodes: Array<INoeud> = [];
    this.mapData.nodes.sort((a, b) => a.getId() < b.getId() ? -1 : 1);
    for (const node of this.mapData.nodes) {
      newNodes.push(EditorNoeud.ofINoeud(this.master, node, this.mapData.height));
    }
    this.mapData.nodes = newNodes;

    const newEdges: Array<IArete> = [];
    this.mapData.edges.sort((a, b) => a.getId() < b.getId() ? -1 : 1);
    for (const edge of this.mapData.edges) {
      newEdges.push(EditorArete.ofIArete(this.master, edge));
    }
    this.mapData.edges = newEdges;
  }

  copy(copy: Editor) {
    this.mapData = copy.mapData;
    this.nodeTilemap = copy.nodeTilemap;
    this.container = copy.container;
    this.scale = copy.scale;
    this.allowMove = copy.allowMove;
    this.allowScroll = copy.allowScroll;
    this.opacity = copy.opacity;
    this.allAretesByRect = copy.allAretesByRect;
    this.grid = copy.grid;
    this.errorContainer = copy.errorContainer;
    this.allAretes = copy.allAretes;
    this.allSettedNodes = copy.allSettedNodes;
    this.gainTexts = copy.gainTexts;
    this.editionMenu = copy.editionMenu;
    this.colorMenu = copy.colorMenu;
    this.editionTools = copy.editionTools;
    this.callHandleKeyUp = copy.callHandleKeyUp;
    this.callHandleKeyDown = copy.callHandleKeyDown;
    this.master = copy.master;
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

  updateStats() {
    nodeStats.innerText =
      "Nœuds : "+ this.mapData.nodes.length + " ("+
      (Visualizer.MAX_NODES - this.mapData.nodes.length) +" dispo.)";
    edgeStats.innerText = "Arêtes : " + this.master.allAretes.children.length;
  }


  handleKey(e: KeyboardEvent, up: boolean) {
    // Shift
    const lastShift = this.master.shiftKey;
    if (e.shiftKey && !this.master.edgeDragCreation) {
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
      // L'alpha juste pour le texte
      if (this.master.gainTexts.alpha === 1) {
        this.master.gainTexts.alpha = 0.4;
      } else {
        this.master.gainTexts.alpha = 1;
      }


      if (this.master.nodeOver !== undefined) {
        if (this.master.nodeOver.isSet) {
          if (this.master.mode === EditionMode.Node) {
            if (lastCtrl) {
              if (this.master.nodeOver.fillStyle.texture !==
                  COLOR_MAP[this.master.choosenColor]) {
                this.master.nodeOver.redraw({ alpha: 0.5 });
              } else {
                this.master.nodeOver.redraw({ alpha: 1, rollBack: true });
              }
            } else {
              this.master.nodeOver.redraw({ alpha: 1, rollBack: true });
            }
          }
        } else {
          if (lastCtrl) {
            this.master.nodeOver.redraw({ alpha: 0.5 });
          } else {
            this.master.nodeOver.redraw({ alpha: 0 });
          }
        }
      }
    }

    this.master.ctrlKey = e.ctrlKey;

    //Escape
    if (!up && e.key === "Escape" && this.master.startingPoint !== undefined) {
      const ind = this.master.startingPoint!.connectedAretes.indexOf(this.master.arete!);
      if (ind !== -1) {
        this.master.startingPoint!.connectedAretes.splice(ind, 1);
      }
      this.master.startingPoint = undefined;
      const temp = this.master.arete;
      this.master.arete = new EditorArete(this.master);
      this.master.allAretes.removeChild(temp!);
      temp!.destroy();
    }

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
            if (!this.master.ctrlKey && (
                  !this.master.nodeOver.isSet ||
                  this.master.nodeOver.fillStyle.texture !==
                  COLOR_MAP[this.master.choosenColor]
              )
            ) {
              this.master.nodeOver.prevColor = this.master.nodeOver.fillStyle.texture!;
              this.master.nodeOver.redraw({ alpha: 0.5 });
            } else {
              this.master.nodeOver.redraw({ alpha: 1, rollBack: true });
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

    // Les chiffres de manière général

    // Les chiffres sont désactivés si jamais on est entrain de rentré un gain
    // dans gainInput.
    if (document.activeElement &&
        document.activeElement.id === "gainInput") {
      return;
    }

    // Les chiffres pour changer le gain
    if (this.master.ctrlKey) {
      if (up || this.master.nodeOver === undefined) return;
      if (e.key === "Backspace") {
        if (this.master.nodeOver.gain > 0) {
          this.master.nodeOver.gain =
            Math.floor(this.master.nodeOver.gain / 10);
        } else if (this.master.nodeOver.gain < 0) {
          this.master.nodeOver.gain =
            Math.ceil(this.master.nodeOver.gain / 10);
        }
        this.master.nodeOver.redrawGain();
        return;
      }

      const num = parseInt(e.key);
      if (0 <= num && num <= 9) {
        if (Math.abs(this.master.nodeOver.gain) === Visualizer.GAIN_MAX) {
          this.master.nodeOver.gain = 0;
        }
        if (this.master.nodeOver.gain >= 0) {
          this.master.nodeOver.gain =
            Math.min(this.master.nodeOver.gain * 10 + num, Visualizer.GAIN_MAX);
        } else {
          this.master.nodeOver.gain =
            Math.max(this.master.nodeOver.gain * 10 - num, Visualizer.GAIN_MIN);
        }
      }
      if (e.key === "-") {
        this.master.nodeOver.gain *= -1;
      }
      this.master.nodeOver.redrawGain();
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
      if (this.master.nodeOver && this.master.mode === EditionMode.Node && !this.master.shiftKey) {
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

      // Gestion du changement de couleur pour l'arete en cours de création
      if (this.master.startingPoint !== undefined && this.master.arete?.strokeStyle.texture !== COLOR_MAP[this.master.choosenColor]) {
        const end = this.master.arete?.getPosFin()!;
        this.master.arete!.clear()
          .moveTo(this.master.startingPoint?.x, this.master.startingPoint?.y)
          .lineTo(end.x, end.y)
          .stroke(this.master.arete?.areteDesign(COLOR_MAP[this.master.choosenColor]));
      }

      // Gestion du changement de couleur pour le noeud qui est créé quand on
      // reste appuyer sur clic gauche
      if (this.master.edgeDragCreation &&
          this.master.nodeOver !== undefined &&
          !this.master.nodeOver.isSet) {
        this.master.nodeOver.redraw({ alpha: 0.5 });
      }
    }
  };

  override getTechnicalPosition(node: INoeud): Vector2 {
    return node.getPosition();
  }

  override draw(): void {
    if (this.editionMenu !== null) {
      this.editionMenu.style.display = "";
      this.editionTools.style.display = "flex";
    }

    addListeners(this);

    this.allowMove = (e) => {
      return e.button === 1 || this.master.mode === EditionMode.Move ||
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

    this.activeMovingAndScrolling();
    this.center();

    // Ajoute sur la grille les noeuds provenant de la map
    for (const node of this.master.mapData.nodes) {
      const ediNode = node as EditorNoeud;
      this.master.allSettedNodes.addChild(ediNode);
      ediNode.redraw({ alpha: 1, rollBack: true });
      isCollide(this.master.allObjectByCollisionBox,
                { endPoint: ediNode, startingPoint: ediNode },
                ediNode);
    }

    // Ajoute sur la grille les aretes provenant de la map
    for (const edge of this.master.mapData.edges) {
      const ediArete = edge as EditorArete;
      this.master.allAretes.addChild(ediArete);
      ediArete.redraw({ alpha: 1, rollBack: true });
      isCollide(this.master.allObjectByCollisionBox,
                { endPoint: ediArete.endPoint!, startingPoint: ediArete.startingPoint! },
                ediArete);
      ediArete.addEvents();
    }

    // Gestion du dessin de la grille.
    for (let i = Visualizer.DIM_MIN; i <= Visualizer.DIM_MAX; i++) {
      this.grid
        .moveTo(i * Visualizer.nodeSpacing + Visualizer.nodeSpacing / 2, Visualizer.realMin)
        .lineTo(i * Visualizer.nodeSpacing + Visualizer.nodeSpacing / 2, Visualizer.realMax)
        .moveTo(Visualizer.realMin, i * Visualizer.nodeSpacing + Visualizer.nodeSpacing / 2)
        .lineTo(Visualizer.realMax, i * Visualizer.nodeSpacing + Visualizer.nodeSpacing / 2);
    }
    this.grid.stroke({ alpha: this.opacity, color: 0xffffff });


    this.callHandleKeyDown = (e) => this.handleKey!(e, false);
    this.callHandleKeyUp = (e) => this.handleKey!(e, true);

    // Ajout des events sur l'app
    app.stage.hitArea = app.screen;
    app.stage.eventMode = "dynamic";
    app.stage.on("mousemove", mouseMove, this);
    app.stage.on("rightclick", mouseClick, this);
    document.addEventListener("keydown", this.callHandleKeyDown);
    document.addEventListener("keyup", this.callHandleKeyUp);


    // Ajout de elements sur l'app
    this.container.addChild(this.allAretes);
    this.container.addChild(this.allSettedNodes);
    this.container.addChild(this.errorContainer);
    this.container.addChild(this.gainTexts);
    this.container.addChild(this.grid);


    // eslint-disable-next-line no-unused-vars
    function mouseMove(this: Editor, event: FederatedPointerEvent) {
      this.updateStats();
      var pt = event.getLocalPosition(this.container);
      var nOver = this.master.nodeOver;
      if (nOver) {
        var dx = pt.x - nOver.x;
        var dy = pt.y - nOver.y;
        if ((dx * dx + dy * dy) > ((Visualizer.nodeSpriteSize / 2) * (Visualizer.nodeSpriteSize / 2))) {
          this.master.nodeOver = undefined;
          if (!nOver.isSet) {
            this.master.allSettedNodes.removeChild(nOver);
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
        if (this.master.mapData.getNode(cirX, cirY) !== undefined) {
          this.master.nodeOver = this.master.mapData.getNode(cirX, cirY) as EditorNoeud;
        } else if (this.master.mode === EditionMode.Node &&
            (!this.master.shiftKey || this.master.edgeDragCreation) && !this.master.ctrlKey) {
          if (this.master.nodeOver === undefined) {
            var target = new EditorNoeud(this.master, COLOR_MAP[this.master.choosenColor]);
            target.setPosition(cirX, cirY);
            this.master.nodeOver = target;
            this.master.allSettedNodes.addChild(target);
            target.prevColor = target.fillStyle.texture!;
            target.redraw({ alpha: 0.5 });
          }
        }
      }

      // Est ce que une arete est entrain d'être créée ?
      if (this.master.startingPoint !== undefined) {
        if (this.master.mode === EditionMode.Arete || this.master.shiftKey) {
          if (!this.master.nodeOver || !this.master.nodeOver.isSet && !this.master.edgeDragCreation) {
            const t = event.getLocalPosition(this.container);
            this.master.arete!.clear()
              .moveTo(this.master.startingPoint?.x, this.master.startingPoint?.y)
              .lineTo(t.x, t.y)
              .stroke(this.master.arete?.areteDesign(COLOR_MAP[this.master.choosenColor]));
            this.master.arete!.endPos = new Vector2(t.x, t.y);
          }
        } else {
          const ind = this.master.startingPoint!.connectedAretes.indexOf(this.master.arete!);
          if (ind !== -1) {
            this.master.startingPoint!.connectedAretes.splice(ind, 1);
          }
          this.master.startingPoint = undefined;
          const temp = this.master.arete;
          this.master.arete = new EditorArete(this.master);
          this.master.allAretes.removeChild(temp!);
          temp!.destroy();
        }
      }
    }

    // eslint-disable-next-line no-unused-vars
    function mouseClick(this: Editor) {
      if (this.master.startingPoint !== undefined && this.master.mode === EditionMode.Arete) {
        const ind = this.master.startingPoint!.connectedAretes.indexOf(this.master.arete!);
        if (ind !== -1) {
          this.master.startingPoint!.connectedAretes.splice(ind, 1);
        }
        this.master.startingPoint = undefined;
        const temp = this.master.arete;
        this.master.arete = new EditorArete(this.master);
        this.master.allAretes.removeChild(temp!);
        temp!.destroy();
      }
    }
  }

  redrawAll(old: Array<Texture>): void {
    for (var e of this.master.allSettedNodes.children) {
      if (e instanceof EditorNoeud) {
        e.prevColor = COLOR_MAP[old.indexOf(e.prevColor)];
        e.redraw({ rollBack: true });
      }
    }
    for (var e of this.master.allAretes.children) {
      if (e instanceof EditorArete && e.endPoint !== undefined) {
        e.prevColor = COLOR_MAP[old.indexOf(e.prevColor!)];
        e.redraw({ rollBack: true });
      }
    }
    if (this.master.startingPoint !== undefined) {
      const end = this.master.arete?.getPosFin()!;
      this.master.arete!.clear()
        .moveTo(this.master.startingPoint?.x, this.master.startingPoint?.y)
        .lineTo(end.x, end.y)
        .stroke(this.master.arete?.areteDesign(COLOR_MAP[this.master.choosenColor]));
    }
  }

  override hide(): void {
    super.hide();
    if (this.editionMenu != null) {
      this.editionMenu.style.display = "none";
    }
    if (this.colorMenu != null) {
      this.colorMenu.style.display = "none";
    }
    if (this.editionTools != null) {
      this.editionTools.style.display = "none";
    }

    removeListeners(this);

    app.stage.off("mousemove");
    app.stage.off("rightclick");
    document.removeEventListener("keydown", this.callHandleKeyDown!);
    document.removeEventListener("keyup", this.callHandleKeyUp!);


    // Reset class
    document.getElementById("nodeButton")?.classList.remove("buttonSelected");
    document.getElementById("moveButton")?.classList.remove("buttonSelected");
    document.getElementById("areteButton")?.classList.remove("buttonSelected");
    document.getElementById("trashButton")?.classList.remove("buttonSelected");

    nodeStats.innerText = "";
    edgeStats.innerText = "";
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
          const arete = new Arete(
            id++, //id
            nodes[this.allSettedNodes.children.indexOf(graphChild.startingPoint!)], // debut
            nodes[this.allSettedNodes.children.indexOf(graphChild.endPoint!)], // fin
            COLOR_MAP.indexOf(graphChild?.strokeStyle.texture ?? COLOR_MAP[0]), // couleur
          );
          if (arete.debut === undefined || arete.fin === undefined) return;

          edges.push(arete);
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
