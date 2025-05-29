import { IStrategy } from "./iStrategy.ts";
import { MapData } from "./mapData.ts";
import TOML from "toml";
import { Tour } from "./tour.ts";
import { TourMetadata } from "./types.ts";

export class Replay implements IStrategy {
    nombreTotalTours: number;
    fileContent: any; // TOML Format
    tours: Array<Tour | undefined>;

    constructor(filename: string) {
        // Throws exception when TOML error
        this.fileContent = TOML.parse(filename);
        this.nombreTotalTours = Object.getOwnPropertyNames(this.fileContent).length;
        this.tours = new Array<Tour | undefined>();
        for (let i = 0; i < this.nombreTotalTours; i++)
            this.tours.push(undefined);
    }

    // Throws exception when error while parsing the dump
    async fetchTourMetadata(number: number): Promise<TourMetadata> {
        if (this.tours[number] === undefined)
            this.tours[number] = new Tour(Tour.parseMetadata(this.fileContent[`Tour_${number}`]["Metadonnees"]));

        return this.tours[number]?.metadata;
    }

    // Throws exception when error while parsing the dump
    async fetchTour(number: number): Promise<Tour> {
        // If the map is not null, nothing is null
        if (this.tours[number]?.map != null)
            return this.tours[number];

        if (this.tours[number] !== undefined) {
            this.tours[number].map = MapData.parseMap(this.fileContent[`Tour_${number}`]["Carte"]);
        }
        else
            this.tours[number] = Tour.ofTOMLWithMap(this.fileContent[`Tour_${number}`]);

        return this.tours[number];
    }

    async getNombreTour(): Promise<number> {
        return this.nombreTotalTours;
    }

    isLastTurn(turn: number): boolean {
        return turn === this.nombreTotalTours - 1;
    }
}
