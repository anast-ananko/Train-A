import {
  Carriage,
  EnrichedOrder,
  Order,
  Schedule,
  Station,
} from '../../shared/models/order.model';

function filterCarriagesForTrain(
  orderCarriageTypes: string[],
  carriages: Carriage[],
): Carriage[] {
  return carriages.filter((carriage) =>
    orderCarriageTypes.includes(carriage.code),
  );
}

function calculateTotalSeatsInCarriage(carriage: Carriage): number {
  return carriage.rows * (carriage.leftSeats + carriage.rightSeats);
}
/**
 *
 * @param seatId
 * @param orderCarriages
 * @param trainCarriages
 * @returns type of the carriage, its number and the number of the seat in the carriage
 */
export function findCarriageTypeForSeat(
  seatId: number,
  orderCarriages: string[],
  trainCarriages: Carriage[],
): { carriageType: string; carNumber: number; seatNumberInCarriage: number } {
  let currentSeatIndex = 0;

  for (let i = 0; i < orderCarriages.length; i++) {
    const carriageType = orderCarriages[i];
    const carriage = trainCarriages.find((c) => c.code === carriageType);

    if (carriage) {
      const totalSeats = calculateTotalSeatsInCarriage(carriage);
      if (seatId <= currentSeatIndex + totalSeats) {
        const seatNumberInCarriage = seatId - currentSeatIndex;
        return {
          carriageType: carriage.name,
          carNumber: i + 1,
          seatNumberInCarriage,
        };
      }
      currentSeatIndex += totalSeats;
    }
  }
  return { carriageType: '', carNumber: 0, seatNumberInCarriage: seatId };
}
/**
 * Calculates the duration of the stops
 * @param schedule
 * @returns
 */
function calculateStopTimes(schedule: Schedule): string[] {
  const stopTimes: string[] = [];
  const { segments } = schedule;
  for (let i = 1; i < segments.length; i++) {
    const previousArrival = new Date(segments[i - 1].time[1]);
    const currentDeparture = new Date(segments[i].time[0]);
    const stopDuration = Math.max(
      0,
      currentDeparture.getTime() - previousArrival.getTime(),
    );

    const hours = Math.floor(stopDuration / (1000 * 60 * 60));
    const minutes = Math.floor((stopDuration % (1000 * 60 * 60)) / (1000 * 60));

    if (hours === 0) {
      stopTimes.push(`${minutes}m`);
    } else {
      stopTimes.push(`${hours}h ${minutes}m`);
    }
  }

  return stopTimes;
}
/**
 * transforms the received data to the required view (stations names, seat number, carriage number, carriage name, etc.)
 * Returns new order with transfromed data (of type EnrichedOrder)
 */
export function transformOrders(
  orders: Order[],
  stations: Station[],
  carriages: Carriage[],
): EnrichedOrder[] {
  const stationMap = new Map<number, string>();
  stations.forEach((station) => {
    stationMap.set(station.id, station.city);
  });

  return orders.map((order) => {
    const startIndex = order.path.indexOf(order.stationStart);
    const endIndex = order.path.indexOf(order.stationEnd);
    let segmentEndIndex = endIndex;

    if (order.stationEnd === order.path[order.path.length - 1]) {
      segmentEndIndex = order.schedule.segments.length;
    }

    const slicedSegments =
      startIndex !== -1 && endIndex !== -1 && startIndex <= endIndex
        ? order.schedule.segments.slice(startIndex, segmentEndIndex)
        : [];

    const trainCarriages = filterCarriagesForTrain(order.carriages, carriages);
    const userCarriageType = findCarriageTypeForSeat(
      order.seatId,
      order.carriages,
      trainCarriages,
    );

    const userCarriageName = userCarriageType.carriageType;
    const { seatNumberInCarriage } = userCarriageType;

    const userCarNumber = userCarriageType.carNumber;
    const ridePrice = slicedSegments.reduce((totalPrice, segment) => {
      const segmentPrice = segment.price[userCarriageName];
      return totalPrice + segmentPrice;
    }, 0);

    const stopsTimesResult = calculateStopTimes(order.schedule);

    return {
      ...order,
      stationStartName: stationMap.get(order.stationStart) || '',
      stationEndName: stationMap.get(order.stationEnd) || '',
      pathNames: order.path.map((stationId) => stationMap.get(stationId) || ''),
      userSegments: slicedSegments,
      carriageType: userCarriageName,
      carNumber: userCarNumber,
      seatNumber: seatNumberInCarriage,
      price: ridePrice,
      stopsTime: stopsTimesResult,
    };
  });
}
