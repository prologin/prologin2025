import { IStrategy } from "./iStrategy";
import TOML from "toml";
import { Tour } from "./tour";
import { TourMetadata } from "./types";
import { showWarningBox } from "../dom/warningBox";

export class Spectator implements IStrategy {
  ws: WebSocket;
  tours: Array<Tour>;
  private resolver: ((_: Tour) => void) | null = null;
  ready: Promise<void>;  // Resolved when the websocket connection is opened
  requestedTurn = -1;

  constructor() {

    this.ws = new WebSocket(`ws://${window.location.host}/spectator`);
    this.tours = new Array();

    // while the websocket is alive, listen for incoming turns
    this.ws.onmessage = (event: MessageEvent<string>) => {
      try {
        if (event.data !== "") {
          const data: any = TOML.parse(event.data);
          const t = Tour.ofTOMLWithMap(data[Object.keys(data)[0]]);
          this.tours.push(t);

          // if the viewer is waiting for a turn, resolve the promise
          if (this.resolver != null) {
            if (this.tours.length > this.requestedTurn)
              this.resolver(t);
          }
        }
      } catch (e) {
        showWarningBox("Une erreur inattendue est survenue...");
        console.error(e);
      }
    };

    this.ready = new Promise<void>(resolve => {
      this.ws.onopen = () => resolve();
    });

    this.loadTurns();
  }

  async loadTurns() {
    await this.ready;
    this.ws.send(JSON.stringify({ data: { turns: -1 }, op: 1 }));
  }

  async fetchTour(number: number): Promise<Tour> {
    // ensure the WS is open
    await this.ready;

    if (number + 1 < this.tours.length)
      return this.tours[number + 1];

    // wait for a response from the websocket before returning the turn
    this.requestedTurn = number + 1;
    return new Promise<Tour>((resolve) => {
      this.resolver = resolve;
    });
  }

  async fetchTourMetadata(number: number): Promise<TourMetadata> {
    return this.fetchTour(number).then(t => t.metadata);
  }

  async getNombreTour(): Promise<number> {
    return this.tours.length;
  }

  isLastTurn(turn: number): boolean {
    return this.ws.readyState === WebSocket.CLOSED && turn === this.tours.length - 1;
  }
}
