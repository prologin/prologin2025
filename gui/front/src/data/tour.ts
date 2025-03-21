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
      aretePrise: TOMLMetadata["Arete_prise"],
      couleur1: TOMLMetadata["Couleur_1"],
      couleur2: TOMLMetadata["Couleur_2"],
      debug: TOMLMetadata["Debug"],
      joueur: TOMLMetadata["Joueur"],
      noeudsFusionnes: {
        noeuds: TOMLMetadata["Historique_contraction"].noeuds,
        representant: TOMLMetadata["Historique_contraction"].representant,
      },
      scoreJ1: TOMLMetadata["Score_J1"],
      scoreJ2: TOMLMetadata["Score_J2"],
    };
  }
}
