import { INoeud } from "./iNoeud";

export interface IArete {
  getId(): number;
  getDebut(): INoeud;
  getFin(): INoeud;
  getCouleur(): number;
  getProprietaire(): number;
}
