import { IDebug } from "./iDebug";

export class DebugPoint implements IDebug {
  x: number;
  y: number;
  debugCouleur: Array<number> = [];

  constructor(x: number, y: number, debugCouleur: number) {
    this.x = x;
    this.y = y;
    this.debugCouleur.push(debugCouleur);
  }

  getDebugCouleur(): Array<number> {
    return this.debugCouleur;
  }
}
