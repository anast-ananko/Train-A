import {
  Schedule,
  Route,
  Carriage,
  SegmentDetails,
  StationResponse,
} from '../search.models';

export function findStationIndices(
  route: Route,
  fromStationId: number,
  toStationId: number,
): { fromIndex: number; toIndex: number } {
  const fromIndex = route.path.indexOf(fromStationId);
  const toIndex = route.path.indexOf(toStationId);
  return { fromIndex, toIndex };
}

export function getSegmentTimes(
  schedule: Schedule,
  fromIndex: number,
  toIndex: number,
): { startTime: string; endTime: string } {
  const firstSegment = schedule.segments[fromIndex];
  const lastSegment = schedule.segments[toIndex - 1];
  return {
    startTime: firstSegment.time[0],
    endTime: lastSegment.time[1],
  };
}

export function calculateTotalPrices(
  schedule: Schedule,
  fromIndex: number,
  toIndex: number,
): { [key: string]: number } {
  return Object.keys(schedule.segments[fromIndex].price).reduce(
    (acc, carriageType) => {
      acc[carriageType] = schedule.segments
        .slice(fromIndex, toIndex)
        .reduce((total, segment) => {
          return total + (segment.price[carriageType] || 0);
        }, 0);
      return acc;
    },
    {} as { [key: string]: number },
  );
}

export function getCarriageClassName(carriageNumber: number): string {
  switch (carriageNumber) {
    case 1:
      return '1st class';
    case 2:
      return '2nd class';
    case 3:
      return '3rd class';
    default:
      return `${carriageNumber}th class`;
  }
}

export function calculateAvailableSeats(
  schedule: Schedule,
  carriagesResults: Carriage[],
  fromIndex: number,
  toIndex: number,
): { carriageName: string; carClassName: string; availableSeats: number }[] {
  return carriagesResults.map((carriage) => {
    const totalSeats =
      carriage.rows * (carriage.leftSeats + carriage.rightSeats);
    const occupiedSeatsSet = new Set<number>();

    schedule.segments.slice(fromIndex, toIndex).forEach((segment) => {
      segment.occupiedSeats.forEach((seat) => {
        occupiedSeatsSet.add(seat);
      });
    });

    const occupiedSeats = occupiedSeatsSet.size;
    const carriageNumber = parseInt(carriage.code.match(/\d+/)?.[0] || '0', 10);
    const carClassName = getCarriageClassName(carriageNumber);

    return {
      carriageName: carriage.name,
      carClassName,
      availableSeats: totalSeats - occupiedSeats,
    };
  });
}

export function getIntermediateStations(
  route: Route,
  schedule: Schedule,
  fromIndex: number,
  toIndex: number,
  fromCity: string,
  toCity: string,
  stations: StationResponse,
): { stationName: string; arrivalTime?: string; departureTime?: string }[] {
  const firstSegment = schedule.segments[fromIndex];
  const lastSegment = schedule.segments[toIndex - 1];

  const getStationNameById = (id: number): string => {
    const station = stations.find((st) => st.id === id);
    return station ? station.city : `City ${id}`;
  };

  return [
    {
      stationName: fromCity,
      departureTime: firstSegment.time[0],
    },
    ...schedule.segments
      .slice(fromIndex, toIndex - 1)
      .map((segment, index, array) => ({
        stationName: getStationNameById(route.path[fromIndex + index + 1]),
        arrivalTime: segment.time[1],
        departureTime: array[index + 1]
          ? array[index + 1].time[0]
          : lastSegment.time[0],
      })),
    {
      stationName: toCity,
      arrivalTime: lastSegment.time[1],
    },
  ];
}

export function getSegmentDetails(
  route: Route | null,
  schedule: Schedule,
  fromStationId: number,
  toStationId: number,
  carriagesResults: Carriage[],
  fromCity: string,
  toCity: string,
  stations: StationResponse,
): SegmentDetails | null {
  if (!route || !route.path || !schedule.segments) {
    return null;
  }

  const { fromIndex, toIndex } = findStationIndices(
    route,
    fromStationId,
    toStationId,
  );
  if (fromIndex === -1 || toIndex === -1 || fromIndex >= toIndex) {
    return null;
  }

  const { startTime, endTime } = getSegmentTimes(schedule, fromIndex, toIndex);
  const totalPrices = calculateTotalPrices(schedule, fromIndex, toIndex);
  const availableSeats = calculateAvailableSeats(
    schedule,
    carriagesResults,
    fromIndex,
    toIndex,
  );
  const intermediateStations = getIntermediateStations(
    route,
    schedule,
    fromIndex,
    toIndex,
    fromCity,
    toCity,
    stations,
  );

  const carClassNames = Object.keys(totalPrices).reduce(
    (acc, key) => {
      const carriageNumber = parseInt(key.match(/\d+/)?.[0] || '0', 10);
      acc[key] = getCarriageClassName(carriageNumber);
      return acc;
    },
    {} as { [key: string]: string },
  );

  return {
    startTime,
    endTime,
    totalPrices,
    availableSeats,
    rideId: schedule.rideId,
    intermediateStations,
    routeId: route.id,
    fromCity,
    toCity,
    occupiedSeats: [],
    carClassNames,
  };
}
