import { IStrategy } from "./iStrategy";
import TOML from "toml";
import { Tour } from "./tour";
import { TourMetadata } from "./types";

export class Spectator implements IStrategy {
	ws: WebSocket;
	tours: Array<Tour>;
	private resolver: ((_: Tour) => void) | null = null;
	ready: Promise<void>;  // Resolved when the websocket connection is opened

	constructor() {

		this.ws = new WebSocket(`ws://${window.location.host}/spectator`);
		this.tours = new Array();

		// while the websocket is alive, listen for incoming turns
		this.ws.onmessage = (event: MessageEvent<string>) => {
			const data: any = TOML.parse(event.data);
			const t: Tour = Tour.ofTOMLWithMap(data[Object.keys(data)[0]]);
			this.tours.push(t);

			// if the viewer is waiting for a turn, resolve the promise
			if (this.resolver !== null) {
				this.resolver(t);
			}
		};

		this.ready = new Promise<void>(resolve => {
			this.ws.onopen = () => resolve();
		});
	}

	async fetchTour(number: number): Promise<Tour> {
		// ensure the WS is open
		await this.ready;

		const missingTurns = number + 2 - this.tours.length;
		if (missingTurns > 0) {
			// there are more turns to request from the spectator
			this.ws.send(JSON.stringify({ data: { turns: missingTurns }, op: 1 }));

			// wait for a response from the websocket before returning the turn
			return new Promise<Tour>((resolve) => {
				this.resolver = resolve;
			});
		}
		return this.tours[number];
	}

	async fetchTourMetadata(number: number): Promise<TourMetadata> {
		return this.fetchTour(number).then(t => t.metadata);
	}

	async getNombreTour(): Promise<number> {
		return this.ws.OPEN ? 500 : this.tours.length;
	}
}