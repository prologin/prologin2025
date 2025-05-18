import { EditionMode, Editor } from "./editor";
import { COLOR_MAP } from "../resources";
import { EditorArete } from "./editorArete";
import { EditorNoeud } from "./editorNoeud";
import { MapData } from "../data/mapData";
import TOML from "toml";
import { showWarningBox } from "../dom/warningBox";

function colorPickerListener(editor: Editor) {
  if (editor.colorMenu !== null) {
    editor.colorMenu.style.display = "";
    // Add click event on all color in the color picker
    for (let i: number = 0; i < editor.colorMenu.children.length; i++) {
      const a = i;
      editor.colorMenu.children[i].addEventListener("click", () => {
        editor.colorMenu?.children[editor.master.choosenColor].classList
          .toggle("colorSelected");
        editor.master.choosenColor = a;
        editor.colorMenu?.children[editor.master.choosenColor].classList
          .toggle("colorSelected");
      });
    }
    editor.colorMenu?.children[0].classList.toggle("colorSelected");
  }
}

function modeButtonListener(editor: Editor) {
  editor.toggleButton();
  document.getElementById("nodeButton")
    ?.addEventListener("click", () => {
      editor.toggleButton();
      editor.master.mode = EditionMode.Node;
      editor.toggleButton();
    });

  document.getElementById("trashButton")
    ?.addEventListener("click", () => {
      editor.toggleButton();
      editor.master.mode = EditionMode.Delete;
      editor.toggleButton();
    });
  document.getElementById("areteButton")
    ?.addEventListener("click", () => {
      editor.toggleButton();
      editor.master.mode = EditionMode.Arete;
      editor.toggleButton();
    });
  document.getElementById("moveButton")
    ?.addEventListener("click", () => {
      editor.toggleButton();
      editor.master.mode = EditionMode.Move;
      editor.toggleButton();
    });

  document.getElementById("centerButton")
    ?.addEventListener("mousedown", () => {
      editor.center();
    });
}

function exportButtonListener(editor: Editor) {
  document.getElementById("exportButton")
    ?.addEventListener("mousedown", () => {
      const map = editor.exporter()!;
      if (map.edges.length === 0) {
        showWarningBox("La map exporté est invalide celle-ci doit au moins " +
                       "contenir 1 arete");
        return;
      }
      if (map.nodes.length < 3) {
        showWarningBox("La map exporté est invalide celle-ci doit au moins " +
                       "contenir 3 noeuds");
        return;
      }
      const content = map.toString();
      const file = "carte.toml";

      const blob = new Blob([content], { type: "application/toml" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = file;

      // Trigger the download
      document.body.appendChild(a);
      a.click();

      // Cleanup
      document.body.removeChild(a);
      URL.revokeObjectURL(a.href);
    });
}

function randomColorSelectorListener(editor: Editor) {
  const randomColorSelector = document.getElementById("random-color-selector")!;
  document.getElementById("randomColorButton")
    ?.addEventListener("mousedown", () => {
      if (randomColorSelector.style.display === "" ||
          randomColorSelector.style.display === "none") {
        randomColorSelector.style.display = "block";
      } else {
        randomColorSelector.style.display = "none";
      }
    });

  // Add event for the random color selector
  const randomColorSelectorSubmit =
    document.getElementById("random-color-selector__input")! as HTMLInputElement;
  const randomColorError = document.getElementById("random-color-selector__error")!;

  document.getElementById("random-color-selector__begin")
    ?.addEventListener("change", () => {
      const begin = parseInt(
        (document.getElementById("random-color-selector__begin") as HTMLInputElement)
      ?.value);
      const end = parseInt(
        (document.getElementById("random-color-selector__end") as HTMLInputElement)
      ?.value);
      if (begin > end) {
        randomColorError.innerText = "Attention le début est supérieur à la fin !";
        randomColorSelectorSubmit.disabled = true;
      } else {
        randomColorError.innerText = "";
        randomColorSelectorSubmit.disabled = false;
      }
    });

  document.getElementById("random-color-selector__end")
    ?.addEventListener("change", () => {
      const begin = parseInt(
        (document.getElementById("random-color-selector__begin") as HTMLInputElement)
      ?.value);
      const end = parseInt(
        (document.getElementById("random-color-selector__end") as HTMLInputElement)
      ?.value);
      if (begin > end) {
        randomColorError.innerText = "Attention le début est supérieur à la fin !";
        randomColorSelectorSubmit.disabled = true;
      } else {
        randomColorError.innerText = "";
        randomColorSelectorSubmit.disabled = false;
      }
    });

  document.getElementById("random-color-selector__input")
    ?.addEventListener("mousedown", () => {
      const begin = parseInt(
        (document.getElementById("random-color-selector__begin") as HTMLInputElement)
      ?.value);
      const end = parseInt(
        (document.getElementById("random-color-selector__end") as HTMLInputElement)
      ?.value);

      const range = end - begin + 1;
      for (const node of editor.mapData.nodes) {
        const eNode = node as EditorNoeud;
        const rand = Math.floor(Math.random() * range) + begin;
        const tex = COLOR_MAP[rand];
        eNode.prevColor = tex;
        eNode.redraw({ alpha: eNode.alpha, rollBack: true });
      }

      for (const edge of editor.allAretes.children) {
        const eNode = edge as EditorArete;
        const rand = Math.floor(Math.random() * range) + begin;
        const tex = COLOR_MAP[rand];
        eNode.prevColor = tex;
        eNode.redraw({ alpha: eNode.alpha, rollBack: true });
      }
      randomColorSelector.style.display = "none";
    });
}

function randomGainSelectorListener(editor: Editor) {
  const randomGainSelector = document.getElementById("random-gain-selector")!;
  document.getElementById("randomGainButton")
    ?.addEventListener("mousedown", () => {
      if (randomGainSelector.style.display === "" ||
          randomGainSelector.style.display === "none") {
        randomGainSelector.style.display = "block";
      } else {
        randomGainSelector.style.display = "none";
      }
    });

  // Add event for the random color selector
  const randomGainSelectorSubmit =
    document.getElementById("random-gain-selector__input")! as HTMLInputElement;
  const randomGainError = document.getElementById("random-gain-selector__error")!;

  document.getElementById("random-gain-selector__begin")
    ?.addEventListener("change", () => {
      const begin = parseInt(
        (document.getElementById("random-gain-selector__begin") as HTMLInputElement)
      ?.value);
      const end = parseInt(
        (document.getElementById("random-gain-selector__end") as HTMLInputElement)
      ?.value);
      if (begin > end) {
        randomGainError.innerText = "Attention, le minimum est supérieur au maximum !";
        randomGainSelectorSubmit.disabled = true;
      } else {
        randomGainError.innerText = "";
        randomGainSelectorSubmit.disabled = false;
      }
    });

  document.getElementById("random-gain-selector__end")
    ?.addEventListener("change", () => {
      const begin = parseInt(
        (document.getElementById("random-gain-selector__begin") as HTMLInputElement)
      ?.value);
      const end = parseInt(
        (document.getElementById("random-gain-selector__end") as HTMLInputElement)
      ?.value);
      if (begin > end) {
        randomGainError.innerText = "Attention, le minimum est supérieur au maximum !";
        randomGainSelectorSubmit.disabled = true;
      } else {
        randomGainError.innerText = "";
        randomGainSelectorSubmit.disabled = false;
      }
    });

  document.getElementById("random-gain-selector__input")
    ?.addEventListener("mousedown", () => {
      const begin = parseInt(
        (document.getElementById("random-gain-selector__begin") as HTMLInputElement)
      ?.value);
      const end = parseInt(
        (document.getElementById("random-gain-selector__end") as HTMLInputElement)
      ?.value);

      const range = end - begin + 1;
      for (const node of editor.mapData.nodes) {
        const eNode = node as EditorNoeud;
        const rand = Math.floor(Math.random() * range) + begin;
        eNode.gain = rand;
        eNode.redrawGain();
      }
      randomGainSelector.style.display = "none";
    });
}

function mapSelectorListener(editor: Editor) {
  const mapSelector = document.getElementById("map-selector")!;
  document.getElementById("loadButton")
    ?.addEventListener("mousedown", () => {
      if (mapSelector.style.display === "" ||
          mapSelector.style.display === "none") {
        mapSelector.style.display = "block";
      } else {
        mapSelector.style.display = "none";
      }
    });

  (document.getElementById("map-selector__input") as HTMLInputElement)
  ?.addEventListener("change", async (e) => {
    const target = e.target! as HTMLInputElement;
    const file: File = target.files![0];
    let map;
    if (file !== undefined) {
      try {
        map = MapData.parseMap(TOML.parse(await file.text())["Carte"]);
      } catch {
        showWarningBox("Une erreur est survenue lors de la lecture de la carte.");
        return;
      }
    }
    const copy: Editor = new Editor(map);
    editor.hide();
    editor.copy(copy);
    mapSelector.style.display = "none";
    editor.draw();
  });
}

function gainInputListener(editor: Editor) {
  const gainInput = document.getElementById("gainInput") as HTMLInputElement;
  gainInput.addEventListener("change", () => {
      if (editor.master.nodeOver !== undefined && !editor.master.nodeOver.isSet) {
        editor.master.nodeOver.gain = parseInt(gainInput.value);
        editor.master.nodeOver.redrawGain();
      }
    });
}

export function addListeners(editor: Editor) {
  colorPickerListener(editor);
  modeButtonListener(editor);
  exportButtonListener(editor);
  randomColorSelectorListener(editor);
  randomGainSelectorListener(editor);
  mapSelectorListener(editor);
  gainInputListener(editor);
}

function removeListener(obj: string | Element) {
  let el;
  if (typeof obj === "string") {
    el = document.getElementById(obj);
  } else {
    el = obj;
  }
  el?.parentNode?.replaceChild(el.cloneNode(true), el);
}


export function removeListeners(editor: Editor) {
    const randomColorSelector = document.getElementById("random-color-selector")!;
    randomColorSelector.style.display = "none";
    const mapSelector = document.getElementById("map-selector")!;
    mapSelector.style.display = "none";

    // Remove all listeners of buttons
    for (var e of editor.colorMenu?.children!) {
      e.classList.remove("colorSelected");
      removeListener(e);
    }
    removeListener("nodeButton");
    removeListener("trashButton");
    removeListener("areteButton");
    removeListener("moveButton");
    removeListener("randomColorButton");
    removeListener("randomGainButton");
    removeListener("exportButton");
    removeListener("centerButton");
    removeListener("loadButton");

    removeListener("map-selector__input");

    removeListener("gainInput");

    removeListener("random-color-selector__input");
    removeListener("random-color-selector__begin");
    removeListener("random-color-selector__end");

    removeListener("random-gain-selector__input");
    removeListener("random-gain-selector__begin");
    removeListener("random-gain-selector__end");
}
