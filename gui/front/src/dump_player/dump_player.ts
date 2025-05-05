import { addLogEntry, clearLogs, hideLogs, initLogsTab, showLogs } from "./logs.js";
import { clearSliderListeners, hideSlider, initSlider, showSlider } from "./turn_slider.ts";
import { hideScoreBar, initScoreBar, showScoreBar, updateScore } from "./score-bar.ts";
import { IStrategy } from "../data/iStrategy.ts";
import { Visualizer } from "../visualizer/visualizer.ts";
import { onHoverChildExit } from "../dom/hover-panel.ts";
import { onHoverExit } from "../dom/edge-hover-panel.ts";

export class DumpPlayer
{
  strategy: IStrategy;
  visualizer: Visualizer;
  currentTurn: number = -1;

  constructor(strategy: IStrategy) {
    this.strategy = strategy;
    this.visualizer = new Visualizer(strategy.fetchTour(-1).map!);
    this.setStrategy(strategy);
  }

  setStrategy(strategy: IStrategy) {
    clearSliderListeners();
    this.strategy = strategy;
    this.visualizer = new Visualizer(strategy.fetchTour(-1).map!);
    this.currentTurn = 0;

    initLogsTab();
    initScoreBar();
    
    const updateTurn = (index: number) => {
      let metadataStart = this.currentTurn;
      if (this.currentTurn >= index) {
        metadataStart = -1;
        clearLogs();
      }

      // We do not need to show node information if the map is changing
      onHoverChildExit();
      onHoverExit();

      for (let i = metadataStart + 1; i <= index; i++) {
        addLogEntry(i, this.strategy.fetchTourMetadata(i));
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

      updateScore(this.strategy.fetchTourMetadata(index));

      const turn = this.strategy.fetchTour(index);
      this.currentTurn = index;
      return turn;
    };

    initSlider(strategy.getNombreTour() - 1, this.visualizer, updateTurn);
    this.show();
  }

  hide() {
    hideSlider();
    hideLogs();
    hideScoreBar();
  }

  show() {
    clearLogs();
    showSlider();
    showLogs();
    showScoreBar();
  }
};
