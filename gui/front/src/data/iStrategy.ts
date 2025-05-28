import { Tour } from "./tour";
import { TourMetadata } from "./types.ts";

export interface IStrategy {
  fetchTourMetadata(_: number): Promise<TourMetadata>;
  fetchTour(_: number): Promise<Tour>;
  getNombreTour(): Promise<number>;
  isLastTurn(_: number): boolean;
}
