import { Arete } from "../arete";
import { Vector2 } from "../../utils/vector2";

export class Noeud {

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
}
