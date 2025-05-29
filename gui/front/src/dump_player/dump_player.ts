import { addLogEntry, clearLogs, hideLogs, initLogsTab, showLogs } from "./logs.js";
import { clearSliderListeners, hideSlider, initSlider, showSlider } from "./turn_slider.ts";
import { hideScoreBar, initScoreBar, showScoreBar, updateScore } from "./score-bar.ts";
import { IStrategy } from "../data/iStrategy.ts";
import { Visualizer } from "../visualizer/visualizer.ts";
import { onHoverChildExit } from "../dom/hover-panel.ts";
import { onHoverExit } from "../dom/edge-hover-panel.ts";

export class DumpPlayer
{
  static strategy: IStrategy;
  static visualizer: Visualizer;
  static currentTurn: number = -1;

  static {
    this.strategy = undefined!;
    this.visualizer = undefined!;
  }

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
};
