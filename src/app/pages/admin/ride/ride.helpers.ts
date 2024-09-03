import { FormControl } from '@angular/forms';
import { Carriage, Station } from '../../../shared/models/order.model';
import { Segment } from '../../../shared/models/ride.model';

export function createStationMap(stations: Station[]): Map<number, string> {
  const stationMap = new Map<number, string>();
  stations.forEach((station) => {
    stationMap.set(station.id, station.city);
  });
  return stationMap;
}

export function createCarriageMap(carriages: Carriage[]): Map<string, string> {
  const carriageMap = new Map<string, string>();
  carriages.forEach((carriage) => {
    carriageMap.set(carriage.code, carriage.name);
  });
  return carriageMap;
}

export function getStationName(
  stationId: number,
  stationMap: Map<number, string>,
): string {
  return stationMap.get(stationId) || 'Unknown Station';
}

export function getCarriageName(
  carriageCode: string,
  carriageMap: Map<string, string>,
): string {
  return carriageMap.get(carriageCode) || 'Unknown Carriage';
}

export function createRidePlaceholder(
  segmemtsLenth: number,
  carriges: string[],
): Segment[] {
  let baseTime = new Date();

  return Array.from({ length: segmemtsLenth }, (x, i) => {
    const startTime = new Date(
      baseTime.getTime() + 15 * (i + 1) * 60 * 1000,
    ).toISOString();
    const endTime = new Date(
      new Date(startTime).getTime() + 20 * 60 * 1000,
    ).toISOString();

    baseTime = new Date(endTime);
    return {
      time: [startTime, endTime],
      price: carriges.reduce((acc, item) => ({ ...acc, [item]: 10 }), {}),
    };
  });
}

export function combineTime(control: FormControl): string {
  const [dateObject, timeObject] = control.value;

  const { year } = dateObject;
  const month = String(dateObject.month + 1).padStart(2, '0');
  const day = String(dateObject.day).padStart(2, '0');
  const seconds = '00';
  const milliseconds = '000';
  const isoString = `${year}-${month}-${day}T${timeObject}:${seconds}.${milliseconds}Z`;

  return isoString;
}
