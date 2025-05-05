import { IArete } from "./iArete";
import { INoeud } from "./iNoeud";
import { Noeud } from "./noeud/noeud";

export class Arete implements IArete
{
  id: number;
  debut: Noeud;
  fin: Noeud;
  couleur: number;

  constructor(id: number, debut: Noeud, fin: Noeud, couleur: number) {
    this.id = id;
    this.debut = debut;
    this.fin = fin;
    this.couleur = couleur;
  }
  getId(): number {
    return this.id;
  }
  getDebut(): INoeud {
    return this.debut;
  }
  getFin(): INoeud {
    return this.fin;
  }
  getCouleur(): number {
    return this.couleur;
  }
}
