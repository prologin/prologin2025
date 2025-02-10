import { Assets, Container, Graphics, GraphicsPath, Matrix, Mesh, Shader, Sprite, Text, Texture, buildGeometryFromPath } from "pixi.js";
import { COLOR_MAP } from "../../resources";
import { MapData } from "../mapParser";
import { Noeud } from "./noeud";
import { Vector2 } from "../../utils/vector2";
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

  /**
   * Ajoute un sprite pour un noeud donné
   * @param node: Noeud à process
   */
  drawOneNode(node: Noeud, container : Container) {
    if (node.parent) return;

    const height = this.mapData.height;
    const min = new Vector2(this.mapData.minX, this.mapData.minY);

    if (node.noeudsAmas.length === 0) {
      const texture: Texture = Assets.get("iceberg_simple");
      const iceberg = new Sprite(texture);
      iceberg.anchor.set(0.5);

      const pos = node.position.subtract(min);
      const x = pos.x * this.spacing + this.spriteSize / 2;
      const y = (height - pos.y) * this.spacing + this.spriteSize / 2;

      iceberg.x = x;
      iceberg.y = y;
      iceberg.scale.set(this.spriteSize / texture.width, this.spriteSize / texture.height);
      iceberg.interactive = true;
      iceberg.on("pointerover", () => {
        console.log(`Hovering iceberg ${node.id}`);
      });


      const divFactor = 1.8;
      const tex = COLOR_MAP[node.couleur];
      const gr = new Graphics()
        .circle(x, y + this.spriteSize / (divFactor * 4), this.spriteSize / divFactor)
        .fill({
          matrix: Matrix.IDENTITY.scale(this.spriteSize / tex.width, this.spriteSize / tex.height),
          texture: tex,
        });

      container.addChild(gr);
      container.addChild(iceberg);

      return;
    }

    let path = new GraphicsPath();

    let currentNode = node.noeudsAmas.splice(0, 1)[0];
    let pos = currentNode.position.subtract(min);
    path = path.moveTo(pos.x * this.spacing + this.spriteSize / 2,
                       (height - pos.y) * this.spacing + this.spriteSize / 2);

    while (node.noeudsAmas.length !== 0) {
      for (const edge of currentNode.aretesLiees) {
        const fin: Noeud = edge.fin.id === currentNode.id ? edge.debut : edge.fin;

        const index = node.noeudsAmas.findIndex((elt: Noeud) => elt.id === fin.id);
        if (index !== -1) {
          currentNode = node.noeudsAmas.splice(index, 1)[0];
          pos = currentNode.position.subtract(min);

          const x = pos.x * this.spacing + this.spriteSize / 2;
          const y = (height - pos.y) * this.spacing + this.spriteSize / 2;

          path = path.lineTo(x, y);
          break;
        }
      }
    }

    const geometry = buildGeometryFromPath({ path });

    const mesh = new Mesh({
      geometry,
      shader: this.nodeShader,
    });

    mesh.interactive = true;
    mesh.on("pointerover", () => {
      console.log(`Hovering iceberg ${node.id}`);
    });

    container.addChild(mesh);
  }

  /**
   * @brief Affiche les id si en mode debug
   */
  drawNodes(container : Container) {
    for (const node of this.mapData.nodes)
      this.drawOneNode(node, container);

    if (window.location.hash !== "#debug")
      return;

    for (const node of this.mapData.nodes) {
      if (node.parent)
        continue;

      const text = new Text({ text: node.id.toString() });
      const min = new Vector2(this.mapData.minX, this.mapData.minY);
      const pos = node.position.subtract(min);

      const height = this.mapData.height - this.mapData.minY - 2;
      text.x = pos.x * this.spacing;
      text.y = (height - pos.y) * this.spacing;

      container.addChild(text);
    }
  }
}
