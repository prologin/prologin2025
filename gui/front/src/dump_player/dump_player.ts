import { addLogEntry, clearLogs, hideLogs, initLogsTab, showLogs } from "./logs.js";
import { clearSliderListeners, hideSlider, initSlider, showSlider } from "./turn_slider.ts";
import { hideScoreBar, initScoreBar, showScoreBar, updateScore } from "./score-bar.ts";
import { IGUI } from "./igui_info.ts";
import { IStrategy } from "../data/iStrategy.ts";
import { Spectator } from "../data/spectator.ts";
import { Visualizer } from "../visualizer/visualizer.ts";
import { onHoverChildExit } from "../dom/hover-panel.ts";
import { onHoverExit } from "../dom/edge-hover-panel.ts";
import { showWarningBox } from "../dom/warningBox.ts";

export class DumpPlayer
{
  static strategy: IStrategy;
  static visualizer: Visualizer;
  static currentTurn: number = -1;

  static {
    this.strategy = undefined!;
    this.visualizer = undefined!;
  }

  static errorCodeToMsg: { [code: number]: string } = {
    1: "cette arête a déjà été capturée.",
    2: "vous avez déjà joué pendant ce tour.",
    3: "la couleur de l'arête ne correspond pas à une des couleurs à jouer.",
    4: "l'arête est invalide. Elle ne peut pas être prise ou n'existe pas.",
    5: "la position est à l'extérieur de la carte",
  };

  static async setStrategy(strategy: IStrategy) {
    clearSliderListeners();
    this.strategy = strategy;
    this.visualizer = new Visualizer((await strategy.fetchTour(-1)).map!);
    this.currentTurn = -1;

    initLogsTab();
    initScoreBar();
    
    const updateTurn = async (index: number) => {
      let metadataStart = this.currentTurn;
      if (this.currentTurn >= index) {
        metadataStart = -1;
        clearLogs();
      }

      // We do not need to show node information if the map is changing
      onHoverChildExit();
      onHoverExit();

      for (let i = metadataStart + 1; i <= index; i++) {
        addLogEntry(i, await this.strategy.fetchTourMetadata(i));
      }

      const onEdgeButtonClick = (e: Event) => {
        const target = e.target as HTMLElement;
        this.visualizer.focusOnEdge(parseInt(target.dataset.id!));
      };
      const buttons = document.getElementsByClassName("edge-btn");
      for (const button of buttons) {
        button.removeEventListener("click", onEdgeButtonClick); // to avoid duplicates
        button.addEventListener("click", onEdgeButtonClick);
      }

      updateScore(await this.strategy.fetchTourMetadata(index));

      const turn = this.strategy.fetchTour(index);
      this.currentTurn = index;
      return turn;
    };

    await initSlider(this.visualizer, async () => await strategy.getNombreTour(), updateTurn, (turn) => this.strategy.isLastTurn(turn));

    this.show();
  }

  static hide() {
    hideSlider();
    hideLogs();
    hideScoreBar();
  }

  static show() {
    clearLogs();
    showSlider();
    showLogs();
    showScoreBar();
  }

  static async redrawLogs() {
    clearLogs();
    for (let i = 0; i <= this.currentTurn; i++) {
      addLogEntry(i, await this.strategy.fetchTourMetadata(i));
    }
  }

  static async selectEdge(id: number) {
    if (!(this.strategy instanceof Spectator))
      return;

    let status: number;
    try {
      status = await this.strategy.capturerArete(id);
    } catch (error) {
      showWarningBox((<Error>error).message);
      return;
    }
    if (status !== 0) {
      showWarningBox(`Arête invalide : ${this.errorCodeToMsg[status]}`);
      return;
    }

    this.strategy.loadTurns();
  }

  static async skipTurn() {
    if (!IGUI.isActive)
      return;

    await (<Spectator> this.strategy).loadTurns();
  }
};
