import { Noeud } from "./noeud/noeud";

export class Arete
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
}
