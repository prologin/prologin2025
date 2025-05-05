import { IArete } from "./iArete";
import { Vector2 } from "../utils/vector2";

export interface INoeud {
  getId(): number;
  getPosition(): Vector2;
  getParent(): INoeud | null;
  getGain(): number;
  getCouleur(): number;
  getNoeudsAmas(): INoeud[];
  getAretesLiees(): IArete[];
}
