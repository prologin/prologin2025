import { Assets } from "pixi.js";
import { CompositeTilemap } from "@pixi/tilemap";
import { MapData } from "../mapParser";
import { Noeud } from "./noeud";
import { Vector2 } from "../../utils/vector2";
import { app } from "../../globals";

export class NodeMap {
  tilemap: CompositeTilemap;

  tileType: number[][];

  mapData: MapData;

  dividingRatio : number;

  getTilemapHeight(): number {
    return this.mapData.height * this.dividingRatio + 2;
  }

  getTilemapWidth(): number {
    return this.mapData.width * this.dividingRatio + 2;
  }

  constructor(mapData: MapData, scale: number, dividingRatio: number) {
    this.mapData = mapData;

    this.tilemap = new CompositeTilemap();
    app.stage.addChild(this.tilemap);
    
    this.dividingRatio = dividingRatio;

    this.tilemap.scale.x = scale / this.dividingRatio;
    this.tilemap.scale.y = scale / this.dividingRatio;

    // Map de taille width*2 x height*2 pour stocker l'id du noeud pour chaque 
    // tile. -1 quand aucun noeud n'est sur cette tile.
    // on fait + 2 pour compter les tiles aux extremites
    this.tileType = Array.from(Array(this.getTilemapHeight()), _ => Array(this.getTilemapWidth()).fill(-1));

    for (const node of mapData.nodes) {
      this.addNodeToMap(node);
    }
  }


  distance(A: Vector2, B: Vector2): number {
    return Math.sqrt(Math.pow(A.x - B.x, 2) + Math.pow(A.y - B.y, 2));
  }

  // Cette fonction applique ce papier de recherche:
  // http://www.cs.yorku.ca/~amana/research/grid.pdf
  // Cette fonction va donc remplir la list passé en parametre `intersections`
  // Celle ci est lisible de la facon suivante:
  // L'indice numéro 1 correspond a tout les intersections entre la droite et
  // les tiles à un y donnée
  //
  // Son contenu correspond quant à lui à:
  // Si jamais l'intersection se fait sur une ligne dans ce cas la fonction va
  // ajouté pour ce `y` son `x` associé dans sa liste, mais aussi ajouté son `x`
  // associé dans la liste `y + 1` (ce n'est pas exactement y + 1 mais plutot le
  // prochain `y` en fonction du vecteur entre A et B)
  //
  // Si jamais l'intersection se fait sur une colonne dans ce cas la fonction va
  // ajouté, pour la plage de `y` dans laquelle le `x` associé se trouve, le
  // `x` - tileSize, et `x` + tileSize.
  //
  // Si jamais l'intersection se fait sur un colonne et une ligne en meme temps
  // alors c'est une insertion de `x` - tileSize et `x` + tileSize dans les
  // listes `y` et `y + 1` (pas exactement y + 1 pour les meme raison qu'au
  // dessus)
  //
  FastVoxelTraversalAlgorithm(A: Vector2,
                              B: Vector2,
                              intersections: {[y: number]: Array<number>})
                              : void {
    const deltaX = B.x - A.x;
    const deltaY = B.y - A.y;
    console.log(`A(${A.x}, ${A.y}) -> B(${B.x}, ${B.y})`);

    // Si jamais on va d'un A.x < B.x on inverse les points
    if (deltaX < 0)
      return this.FastVoxelTraversalAlgorithm(B, A, intersections);

    // Si je suis sur une droite de la forme `x = c` où `c` est une constante
    // Alors on boucle rapidement sur la colonne
    if (deltaX === 0) {
      if (deltaY < 0)
        return this.FastVoxelTraversalAlgorithm(B, A, intersections);

      for (var i = A.y; i <= B.y + 1; i += 1) {
        if (intersections[i] == null)
          intersections[i] = [];
        intersections[i].push(A.x, A.x + 1);
      }
      return;
    }

    // Le a et le b viennent de la formule y = a * x + b
    const a = deltaY / deltaX;
    const b = A.y - a * A.x;

    console.log(`y = ${a} * x + ${b}`);

    let x = A.x;
    let y = A.y;
    const evolutionY = (deltaY < 0 ? -1 : 1);

    if (intersections[y] == null) {
      intersections[y] = [];
    }
    intersections[y].push(x, x + 1);

    if (intersections[y + 1] == null) {
      intersections[y + 1] = [];
    }
    intersections[y + 1].push(x, x + 1);

    let k = 0;

    while ((x !== B.x || y !== B.y) && k < 50) {
      k++;
      // On determine lequel de x ou de y a le plus petit chemin a faire avant d'arrivé a
      // un point d'intersection avec une tile
      const distanceYIntersection = (y % 1 === 0 ?
                                    1 :
                                    evolutionY < 0 ?
                                        y - Math.floor(y) :
                                        Math.ceil(y) - y
                                      ) * evolutionY;

      const distanceXIntersection = (x % 1 === 0 ? 1 : Math.ceil(x) - x);

      const XSuivant = a !== 0 ? ((y + distanceYIntersection - b) / a) : x;
      const YSuivant = a !== 0 ? a * (x + distanceXIntersection) + b : b;

      // Si intersection sur ligne
      if (this.distance(new Vector2(x, y), new Vector2(XSuivant, y + distanceYIntersection)) <
          this.distance(new Vector2(x, y), new Vector2(x + distanceXIntersection, YSuivant))) {
        y += distanceYIntersection;
        x = XSuivant;

        const intersectionLine = Math.ceil(y);

        if (intersections[intersectionLine] == null) {
          intersections[intersectionLine] = [];
        }
        if (x % 1 === 0) {
          intersections[intersectionLine].push(x, x + 1);
        }
        else {
          intersections[intersectionLine].push(Math.ceil(x));
        }

        if (intersections[intersectionLine + 1] == null) {
          intersections[intersectionLine + 1] = [];
        }
        if (x % 1 === 0) {
          intersections[intersectionLine + 1].push(x, x + 1);
        }
        else {
          intersections[intersectionLine + 1].push(Math.ceil(x));
        }
      }
      // Si intersection sur colonne
      else {
        x += distanceXIntersection;
        y = YSuivant;
        const intersectionLine = Math.ceil(y);

        if (intersections[intersectionLine] == null) {
          intersections[intersectionLine] = [];
        }
        intersections[intersectionLine].push(x, x + 1);
        if (y % 1 === 0) {
          if (intersections[intersectionLine + 1] == null) {
            intersections[intersectionLine + 1] = [];
          }
          intersections[intersectionLine + 1].push(x, x + 1);
        }
      }
    }
  }

  nodeToTiles(node: Noeud): Vector2 {
    const min = new Vector2(this.mapData.minX, this.mapData.minY);
    return node.position.subtract(min).multiply(this.dividingRatio);
  }

  /**
   * @brief Ajoute l'id du noeud dans le tileType pour chaque tile qui doit être
   * dessiné pour l'afficher
   * @param node: Noeud à process
   */
  addNodeToMap(node: Noeud) {
    if (node.parent) return;

    const height = this.getTilemapHeight() - 1;
    if (node.noeudsAmas.length === 0) {
      // N, noeud aux coords (x: 1, y:2)
      // Position des tiles autour :
      //
      //   + --- + --- +
      //   | 2,5 | 3,5 |
      //   |     |     |
      //   + --- N --- +
      //   | 2,4 | 3,4 |
      //   |     |     |
      //   + --- + --- +

      const { x, y } = this.nodeToTiles(node);

      this.tileType[height - y][x] = node.id;
      this.tileType[height - y][x + 1] = node.id;
      this.tileType[height - y - 1][x] = node.id;
      this.tileType[height - y - 1][x + 1] = node.id;
      return;
    }

    const intersections : {[y : number] : Array<number>} = {};
    for (let i = 1; i < node.noeudsAmas.length; i++) {
      const { x: xA, y: yA }: {x: number, y: number} = this.nodeToTiles(node.noeudsAmas[i]);
      for (let j = 0; j < i; j++) {
        const { x: xB, y: yB }: {x: number, y: number} = this.nodeToTiles(node.noeudsAmas[j]);
        this.FastVoxelTraversalAlgorithm(new Vector2(xA, yA), new Vector2(xB, yB), intersections);
      }
    }
    for (const prop in intersections) {
      const yInter = Number.parseInt(prop);
      const max = Math.max(...intersections[prop]);
      for (var xInter = Math.min(...intersections[prop]); xInter <= max; xInter++) {
        this.tileType[height - yInter][xInter] = node.id;
      }
    }
  }

  /**
   * @brief Renvoie la texture d'un tile en fonction de ses voisions
   * @param x: coordonnée x du tile à vérifier
   * @param y: coordonnée y du tile à vérifier
   * @param id: id du tile à vérifier 
   */
  chooseTile(x: number, y: number, id: number) {
    const textures = Assets.get("tilemapIn").textures;
    const texturesOut = Assets.get("tilemapOut").textures;

    let left = false;
    let right = false;
    let top = false;
    let bottom = false;

    if (x - 1 >= 0)
      left = this.tileType[y][x - 1] === id;
    if (x + 1 < this.getTilemapWidth())
      right = this.tileType[y][x + 1] === id;

    // NOTE: -1 et +1 inversés parce que dans une liste
    if (y - 1 >= 0)
      top = this.tileType[y - 1][x] === id;
    if (y + 1 < this.getTilemapHeight())
      bottom = this.tileType[y + 1][x] === id;

    if (left && right && top && bottom) {

      let leftTop = false;
      let leftBottom = false;
      let rightTop = false;
      let rightBottom = false;

      if (x - 1 >= 0 && y - 1 >= 0)
        leftTop = this.tileType[y - 1][x - 1] === id;
      if (x - 1 >= 0 && y + 1 < this.getTilemapHeight())
        leftBottom = this.tileType[y + 1][x - 1] === id;

      // NOTE: -1 et +1 inversés parce que dans une liste
      if (x + 1 < this.getTilemapWidth() && y - 1 >= 0)
        rightTop = this.tileType[y - 1][x + 1] === id;
      if (x + 1 < this.getTilemapWidth() && y + 1 < this.getTilemapHeight())
        rightBottom = this.tileType[y + 1][x + 1] === id;

      if (!leftTop) {
        if (!rightBottom)
          return texturesOut["not_lt_rb.png"];
        return texturesOut["not_lt.png"];
      }
      else if (!rightTop) {
        if (!leftBottom)
          return texturesOut["not_lb_rt.png"];
        return texturesOut["not_rt.png"];
      }
      else if (!leftBottom)
        return texturesOut["not_lb.png"];
      else if (!rightBottom)
        return texturesOut["not_rb.png"];
      else
        return textures["center.png"];
    }
    else if (!left && right && top && bottom)
      return textures["edge_l.png"];
    else if (left && !right && top && bottom)
      return textures["edge_r.png"];
    else if (left && right && !top && bottom)
      return textures["edge_t.png"];
    else if (left && right && top && !bottom)
      return textures["edge_b.png"];
    else if (!left && right && !top && bottom)
      return textures["corner_lt.png"];
    else if (left && !right && !top && bottom)
      return textures["corner_rt.png"];
    else if (!left && right && top && !bottom)
      return textures["corner_lb.png"];
    else if (left && !right && top && !bottom)
      return textures["corner_rb.png"];
    console.log(`No texture found for the tile ${x} ${y}!`);
    console.log(`left: ${left}\nright: ${right}\ntop: ${top}\nbottom: ${bottom}`);
    return texturesOut["not_found.png"];
  }

  /**
   * @brief Mets les tile de tileType sr la carte, et mets le bon tile pour les 
   * coins et les bords
   */
  drawNodes() {
    for (let y = 0; y < this.getTilemapHeight(); y++) {
      for (let x = 0; x < this.getTilemapWidth(); x++) {
        if (this.tileType[y][x] !== -1) {
          const tile = this.chooseTile(x, y, this.tileType[y][x]);
          this.tilemap.tile(tile, x * 200, y * 200);
        }
      }
    }
  }
}
