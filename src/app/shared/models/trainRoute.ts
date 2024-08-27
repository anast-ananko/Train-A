export interface TrainRoute {
  id: number;
  path: string[];
  carriages: string[];
}

export type TrainRouteCode = Pick<TrainRoute, 'id'>;

export type CreateTrainRoute = Omit<TrainRoute, 'id'>;
