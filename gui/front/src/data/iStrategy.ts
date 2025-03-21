import { Tour } from "./tour";
import { TourMetadata } from "./types.ts";

export interface IStrategy {
  fetchTourMetadata(_: number): TourMetadata;
  fetchTour(_: number): Tour;
  getNombreTour(): number;
}
