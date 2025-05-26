export type TOMLNode = {
  content: String;
}

export type MapTOMLData = {
  Noeuds: string;
  Aretes: string;
  Debug?: string;
};

export type TourMetadata = {
  joueur : number;
  scoreJ1 : number;
  scoreJ2 : number;
  aretePrise : number;
  couleur1 : number;
  couleur2 : number;
  noeudsFusionnes : Contraction;
}

export type Contraction = {
    representant: number;
    noeuds: number[];
}
