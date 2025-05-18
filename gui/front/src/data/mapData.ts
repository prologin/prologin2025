import { Arete } from "./arete.ts";
import { IArete } from "./iArete.ts";
import { INoeud } from "./iNoeud.ts";
import { MapTOMLData } from "./types.ts";
import { Noeud } from "./noeud/noeud.ts";

export class MapData {
  nodes: Array<INoeud>;
  edges: Array<IArete>;
  bords: Array<IArete>; // Aretes qui forment le contour des noeuds fusionnés
  width: number; // Diff entre les coordonnées min et max
  height: number;
  minX: number; // Coordonnee noeud minimum
  minY: number;

  constructor(
      nodes: Array<INoeud>,
      edges: Array<IArete>,
      bords: Array<IArete>,
      width: number,
      height: number,
      minX: number,
      minY: number,
  ) {
    this.nodes = nodes;
    this.edges = edges;
    this.bords = bords;
    this.width = width;
    this.height = height;
    this.minX = minX;
    this.minY = minY;
  }

  getNode(x: number, y: number): INoeud | undefined {
    return this.nodes
      .find(node => node.getPosition().x === x && node.getPosition().y === y);
  }

  addNode(noeud: INoeud) {
    this.nodes.push(noeud);
  }

  removeNode(noeud: INoeud) {
    const index = this.nodes.indexOf(noeud);
    if (index !== -1) {
      this.nodes.splice(index, 1);
    }
  }

  addEdge(edge: IArete) {
    this.edges.push(edge);
  }

  removeEdge(edge: IArete) {
    const index = this.edges.indexOf(edge);
    if (index !== -1) {
      this.edges.splice(index, 1);
    }
  }

  /**
   * @brief Parse la carte donnée en paramètre
   * @return Une instance de Carte
   * @param data Objet JSON contenant le contenu de la carte
   */
  static parseMap(data: MapTOMLData): MapData {
    const splitNodeData = data["Noeuds"].split("\n").filter((lign: string) => lign !== "");
    const dataNodes = splitNodeData.map((elem: string) => elem.trim().split(" ").map(x => parseInt(x, 10)));

    const areteDataSplit = data["Aretes"].split("\n").filter((lign: string) => lign !== "");
    const areteDataListe = areteDataSplit.map((elem: string) => elem.trim().split(" ").map(x => parseInt(x, 10)));

    // Process Nodes
    const noeuds: Array<Noeud> = [];
    let minX, maxX, minY, maxY = null;

    for (let id = 0; id < dataNodes.length; id++) {
      const nodeData = dataNodes[id];
      const node = new Noeud(id, nodeData[1], nodeData[2], nodeData[3], nodeData[0]);

      // Width and Height calculations
      minX = (minX != null) ? Math.min(node.position.x, minX) : node.position.x;
      maxX = (maxX != null) ? Math.max(node.position.x, maxX) : node.position.x;
      minY = (minY != null) ? Math.min(node.position.y, minY) : node.position.y;
      maxY = (maxY != null) ? Math.max(node.position.y, maxY) : node.position.y;

      // Parent handling: the parent is always before its children
      if (nodeData.length > 4 && nodeData[4] !== id) {
        noeuds[nodeData[4]].addChild(node);
      }

      noeuds.push(node);
    }

    // Process edges
    const areteListe: Array<Arete> = [];
    const bords: Array<Arete> = [];
    for (let id = 0; id < areteDataListe.length; id++) {
      const areteData = areteDataListe[id];
      const arete = new Arete(id, noeuds[areteData[1]], noeuds[areteData[2]], areteData[0], areteData.length > 3 ? areteData[3] : undefined);

      // Si fait partie d'une fusion mais pas du bord, on retire
      if (areteData.length > 4 && areteData[3] === -1 && areteData[4] === 0)
        continue;

      const noeud1 = areteData[1];
      const noeud2 = areteData[2];

      noeuds[noeud1].aretesLiees.push(arete);
      noeuds[noeud2].aretesLiees.push(arete);

      // Si ne fait pas partie d'une fusion
      if (areteData.length <= 3 || areteData[3] !== -1)
        areteListe.push(arete);
      else
        bords.push(arete);
    }

    return new MapData(noeuds, areteListe, bords, maxX! - minX!, maxY! - minY!, minX!, minY!);
  }

  toString(): string {
    let s = "[Carte]\nNoeuds = \"\"\"\n";
    for (var no of this.nodes) {
      s += no.getCouleur() + " " +
           no.getPosition().x + " " +
           no.getPosition().y + " " +
           no.getGain() + "\n";
    }
    s+= "\"\"\"\n";

    s += "Aretes = \"\"\"\n";
    for (var ed of this.edges) {
      s += ed.getCouleur() + " " +
           ed.getDebut().getId() + " " +
           ed.getFin().getId() + "\n";
    }
    s+= "\"\"\"";
    return s;
  }
}

