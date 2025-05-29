import { MapData } from "./mapData";
import { TourMetadata } from "./types.ts";

export class Tour {
  map?: MapData;
  metadata: TourMetadata;

  constructor(
    metadata: TourMetadata,
    map?: MapData,
  ) {
    this.map = map;
    this.metadata = metadata;
  }

  static ofTOMLWithMap(tomlData: any): Tour {
    return new Tour(Tour.parseMetadata(tomlData["Metadonnees"]), MapData.parseMap(tomlData["Carte"]));
  }

  static parseMetadata(TOMLMetadata: any): TourMetadata {
    return {
      aretePrise: TOMLMetadata["Arete_prise"] ?? (() => { throw new Error("Cannot find 'Arete_prise'"); })(),
      couleur1: TOMLMetadata["Couleur_1"] ?? (() => { throw new Error("Cannot find 'Couleur_1'"); })(),
      couleur2: TOMLMetadata["Couleur_2"] ?? (() => { throw new Error("Cannot find 'Couleur_2'"); })(),
      joueur: TOMLMetadata["Joueur"] ?? (() => { throw new Error("Cannot find 'Joueur'"); })(),
      noeudsFusionnes: {
        ...(TOMLMetadata["Historique_contraction"] ?? (() => { throw new Error("Cannot find 'Historique_contraction' or its nodes"); })()),
      },
      scoreJ1: TOMLMetadata["Score_J1"] ?? (() => { throw new Error("Cannot find 'Score_J1'"); })(),
      scoreJ2: TOMLMetadata["Score_J2"] ?? (() => { throw new Error("Cannot find 'Score_J2'"); })(),
    };
  }
}
