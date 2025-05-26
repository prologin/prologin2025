import { IArete } from "./iArete";
import { IDebug } from "./iDebug";
import { INoeud } from "./iNoeud";
import { Noeud } from "./noeud/noeud";

export class Arete implements IArete, IDebug
{
  id: number;
  debut: Noeud;
  fin: Noeud;
  couleur: number;
  proprietaire: number; // 1, 2 pour joueurs 1 et 2, 0 si aucun joueur
  debugCouleur: Array<number> = [];

  constructor(id: number, debut: Noeud, fin: Noeud, couleur: number, proprietaire: number = 0) {
    this.id = id;
    this.debut = debut;
    this.fin = fin;
    this.couleur = couleur;
    this.proprietaire = proprietaire;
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
  getProprietaire(): number {
    return this.proprietaire;
  }
  getDebugCouleur(): Array<number> {
    return this.debugCouleur;
  }
}
