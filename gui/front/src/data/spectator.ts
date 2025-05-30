import { IGUI } from "../dump_player/igui_info";
import { IStrategy } from "./iStrategy";
import TOML from "toml";
import { Tour } from "./tour";
import { TourMetadata } from "./types";
import { showWarningBox } from "../dom/warningBox";

type SpectatorMessage = {
  error: string | undefined,
  map: string | undefined,
  callback: number | undefined,
  igui: boolean | undefined,
  action_allowed: boolean | undefined,
  player_id: number,
}

export class Spectator implements IStrategy {
  ws: WebSocket;
  tours: Map<number, Tour> = new Map();
  private resolvers: Map<number, (_: Tour) => void> = new Map();
  private iguiResolver: ((_: number) => void) | null = null;
  private readyResolver!: ((_: boolean) => void);
  ready: Promise<boolean>;  // Resolved when the websocket connection is opened

  // player_id = 1 or 2 => IGUI
  // player_id = 3 => spectator
  // player_id = 0 => stechec2-server => burn your laptop
  playerId: number = 0;

  constructor() {

    this.ws = new WebSocket(`ws://${window.location.host}/spectator`);

    // while the websocket is alive, listen for incoming turns
    this.ws.onmessage = (event: MessageEvent<string>) => {
      try {
        const data: SpectatorMessage = JSON.parse(event.data);
        if (data.error !== undefined) {
          console.error(`Received error from spectator: ${data.error}`);
          showWarningBox(`Erreur reçue du spectateur : ${data.error}`);
        }
        if (data.action_allowed !== undefined) {
          IGUI.setCanPlay(data.action_allowed);
          console.info(`Can play: ${IGUI.canPlay}`);
        }
        if (data.igui !== undefined) {
          this.playerId = data.player_id;
          this.readyResolver(data.igui === true);
          if (data.igui === true) {
            IGUI.enable(data.player_id);
            console.info(`Connected to interactive GUI! Player ID: ${this.playerId}`);
          } else {
            console.info(`Connected to spectator! Player ID: ${this.playerId}`);
          }
        }
        if (data.callback !== undefined) {
          console.info(`IGUI callback: ${data.callback}`);
          if (this.iguiResolver != null)
            this.iguiResolver(data.callback);
        }
        if (data.map !== undefined) {
          if (data.map === "") {
            console.warn("Received empty dump!");
            return;
          };
          const toml: any = TOML.parse(data.map);
          const key: string = Object.keys(toml)[0];
          const turnNumber: number = parseInt(key.split("_")[1]);
          const t: Tour = Tour.ofTOMLWithMap(toml[key]);
          this.tours.set(turnNumber, t);
          //console.log(`Got turn ${turnNumber}\n${data.map}`);

          // if the viewer is waiting for a turn, resolve the promise
          if (this.resolvers.has(turnNumber)) {
            //console.log(`Resolving promise for turn ${turnNumber}`);
            this.resolvers.get(turnNumber)!(t);
            this.resolvers.delete(turnNumber);
          }
        }
      } catch (e) {
        showWarningBox("Une erreur inattendue est survenue...");
        console.error(e);
      }
    };

    this.ready = new Promise<boolean>(resolve => {
      this.readyResolver = resolve;
    });

    this.loadTurns();
  }

  async loadTurns() {
    const igui = await this.ready;
    if (igui)
      this.ws.send(JSON.stringify({ data: { turns: 1 }, op: 1 }));
    else
      this.ws.send(JSON.stringify({ data: { turns: -1 }, op: 1 }));
  }

  async fetchTour(number: number): Promise<Tour> {
    // ensure the WS is open
    await this.ready;

    if (this.tours.has(number))
      return this.tours.get(number)!;

    // wait for a response from the websocket before returning the turn
    //console.log(`Awaiting turn ${number}`);
    return new Promise<Tour>((resolve) => {
      this.resolvers.set(number, resolve);
    });
  }

  async fetchTourMetadata(number: number): Promise<TourMetadata> {
    return this.fetchTour(number).then(t => t.metadata);
  }

  async getNombreTour(): Promise<number> {
    return this.tours.size;
  }

  isLastTurn(turn: number): boolean {
    return this.ws.readyState === WebSocket.CLOSED && turn === this.tours.size - 1;
  }

  async capturerArete(areteId: number): Promise<number> {
    if (!IGUI.canPlay) {
      throw new Error("Ce n'est pas encore à vous de jouer, veillez attendre d'avoir la main");
    }
    // eslint-disable-next-line camelcase
    this.ws.send(JSON.stringify({ data: { arete_id: areteId }, op: 3 }));
    return new Promise<number>((resolve) => {
      this.iguiResolver = resolve;
    });
  }
}
