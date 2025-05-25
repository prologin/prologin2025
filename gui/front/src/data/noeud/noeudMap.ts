import { Assets, Container, FederatedPointerEvent, Graphics, GraphicsPath, Matrix, Mesh, Shader, Sprite, Text, Texture, buildGeometryFromPath } from "pixi.js";
import { onHoverChildEnter, onHoverChildExit, onHoverEnter, onHoverExit } from "../../dom/hover-panel.js";
import { COLOR_MAP } from "../../resources";
import { IArete } from "../iArete.js";
import { INoeud } from "../iNoeud";
import { MapData } from "../mapData";
import { Vector2 } from "../../utils/vector2";
import { Visualizer } from "../../visualizer/visualizer.js";
import { app } from "../../globals";

export class NodeMap {
  mapData: MapData;

  nodeShader: Shader;

  spriteSize: number;

  spacing: number;

  constructor(mapData: MapData, spacing: number, spriteSize: number) {
    this.mapData = mapData;

    this.spriteSize = spriteSize;
    this.spacing = spacing;

    this.nodeShader = Shader.from({
      gl: {
        fragment: Assets.get("node.frag"),
        vertex: Assets.get("node.vert"),
      },
      resources: {
        uIcebergCenter: Assets.get("iceberg_multiple_center").source,
        uniforms: {
            uResolution: { type: "vec2<f32>", value: [app.canvas.width, app.canvas.height] },
            uTilingScale: { type: "f32", value: 10 },
        },
      },
    });
  }

  buildNodeHover(node: INoeud, parent: INoeud | null, x: number, y: number, container: Container)
  {
    const divFactor = 1.8;
    const gr = new Graphics()
    .circle(x, y + this.spriteSize / (divFactor * 4), this.spriteSize / divFactor)
    .fill({
      alpha: 0,
      color: 0x000000,
    });

    gr.interactive = true;
    gr.zIndex = 1;

    gr.on("pointermove", (event: FederatedPointerEvent) => {
      if (parent)
        onHoverChildEnter(node, parent, event.globalX, event.globalY);
      else
        onHoverEnter(node, event.globalX, event.globalY);
    });
    gr.on("pointerleave", () => {
      if (parent)
        onHoverChildExit();
      else
        onHoverExit();
    });
    container.addChild(gr);
  }

  /**
   * Ajoute un sprite pour un noeud donné
   * @param node: Noeud à process
   */
  private drawOneNode(node: INoeud, bords : Array<IArete>, container : Container) {
    if (node.getParent()) return;

    const height = this.mapData.height;
    const min = new Vector2(this.mapData.minX, this.mapData.minY);

    if (node.getNoeudsAmas().length === 0) {
      const texture: Texture = Assets.get("iceberg_simple");
      const iceberg = new Sprite(texture);
      iceberg.anchor.set(0.5);

      const pos = node.getPosition().subtract(min);
      const x = pos.x * this.spacing + this.spacing / 2;
      const y = (height - pos.y) * this.spacing + this.spacing / 2;

      iceberg.x = x;
      iceberg.y = y;
      iceberg.scale.set(this.spriteSize / texture.width, this.spriteSize / texture.height);
      iceberg.interactive = true;
      iceberg.on("pointermove", (event: FederatedPointerEvent) => {
        onHoverEnter(node, event.globalX, event.globalY);
      });
      iceberg.on("pointerleave", () => {
        onHoverExit();
      });


      const divFactor = 1.8;
      const tex = COLOR_MAP[node.getCouleur()];
      const gr = new Graphics()
        .circle(x, y + this.spriteSize / (divFactor * 4), this.spriteSize / divFactor)
        .fill({
          matrix: Matrix.IDENTITY.scale(this.spriteSize / tex.width, this.spriteSize / tex.height),
          texture: tex,
        });

      container.addChild(gr);
      container.addChild(iceberg);
    } else {
      this.buildAmas(node, min, height, container, bords);
    }
  }

  buildAmas(node: INoeud, min: Vector2, height: number, container: Container, bords: Array<IArete>) {
    let imax: number = -1;
    const edges: {[index: number]: Array<IArete>} = {};
    for (var n of node.getNoeudsAmas()) {
      edges[n.getId()] = [];
      for (var e of n.getAretesLiees()) {
        if (bords.includes(e)) {
          edges[n.getId()].push(e);
        }
      }
      if (imax < 0 || edges[imax].length < edges[n.getId()].length) {
        imax = n.getId();
      }
    }
    const meshes = new Container();
    let path = new GraphicsPath();
    let currentNode = this.mapData.nodes[imax];
    let meet: Array<number> = [];
    while (Object.keys(edges).length !== 0) {
      let pos = currentNode.getPosition().subtract(min);

      const x = pos.x * this.spacing + this.spacing / 2;
      const y = (height - pos.y) * this.spacing + this.spacing / 2 + Visualizer.nodeSpriteSize / 4;

      path = path.moveTo(x, y);
      this.buildNodeHover(currentNode, node, x, y, container);

      while (!meet.includes(currentNode.getId())) {
        meet.push(currentNode.getId());
        const ed = edges[currentNode.getId()].splice(0, 1)[0];
        currentNode = ed.getFin().getId() === currentNode.getId() ? ed.getDebut() : ed.getFin();
        pos = currentNode.getPosition().subtract(min);

        const x = pos.x * this.spacing + this.spacing / 2;
        const y = (height - pos.y) * this.spacing + this.spacing / 2 + Visualizer.nodeSpriteSize / 4;

        this.buildNodeHover(currentNode, node, x, y, container);

        path = path.lineTo(x, y);
        edges[currentNode.getId()].splice(edges[currentNode.getId()].indexOf(ed), 1);
      }

      imax = -1;
      for (var edg in edges) {
        if (edges[edg].length === 0) {
          delete edges[edg];
        } else {
          if (imax < 0 || edges[imax].length < edges[edg].length) {
            imax = parseInt(edg);
          }
        }
      }
      currentNode = this.mapData.nodes[imax];
      meet = [];

      const geometry = buildGeometryFromPath({ path });

      const mesh = new Mesh({
        geometry,
        shader: this.nodeShader,
      });

      meshes.addChild(mesh);
    }
    meshes.interactive = true;
    meshes.on("pointermove", (event: FederatedPointerEvent) => {
      onHoverEnter(node, event.globalX, event.globalY);
    });
    meshes.on("pointerleave", () => {
      onHoverExit();
    });
    container.addChild(meshes);
  }

  /**
   * @brief Affiche les id si en mode debug
   */
  drawNodes(bords : Array<IArete>, container : Container) {
    for (const node of this.mapData.nodes)
      this.drawOneNode(node, bords, container);

    if (window.location.hash !== "#debug")
      return;

    for (const node of this.mapData.nodes) {
      if (node.getParent())
        continue;

      const text = new Text({ text: node.getId().toString() });
      const min = new Vector2(this.mapData.minX, this.mapData.minY);
      const pos = node.getPosition().subtract(min);

      const height = this.mapData.height - this.mapData.minY - 2;
      text.x = pos.x * this.spacing;
      text.y = (height - pos.y) * this.spacing;

      container.addChild(text);
    }
  }
}
