import { Arete } from "../arete";
import { INoeud } from "../iNoeud";
import { Vector2 } from "../../utils/vector2";

export class Noeud implements INoeud {

  id: number;
  position: Vector2;
  parent: Noeud | null = null; // Permet d'avoir la "même" archi que le back
  gain: number;
  couleur: number;
  noeudsAmas: Array<Noeud> = []; // Ensemble de noeuds faisant partie de l'amas.
                                 // Le parent est aussi inclus
  aretesLiees: Array<Arete> = []; // Aretes liées au noeud

  constructor(id: number, x: number, y: number, gain: number, couleur: number) {
    this.id = id;
    this.position = new Vector2(x, y);
    this.gain = gain;
    this.couleur = couleur;
    this.noeudsAmas = [];
  }

  addChild(enfant: Noeud) {
    if (this.noeudsAmas.length === 0) {
      this.noeudsAmas.push(this);
    }

    this.noeudsAmas.push(enfant);
    enfant.parent = this;
  }

  getId(): number {
    return this.id;
  }

  getPosition(): Vector2 {
    return this.position;
  }

  getParent(): Noeud | null {
    return this.parent;
  }

  getGain(): number {
    return this.gain;
  }

  getCouleur(): number {
    return this.couleur;
  }

  getNoeudsAmas(): Noeud[] {
    return this.noeudsAmas;
  }

  getAretesLiees(): Arete[] {
    return this.aretesLiees;
  }
}
