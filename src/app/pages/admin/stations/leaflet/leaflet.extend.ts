import * as Leaflet from 'leaflet';
import { ConnectedStation } from '../stations.model';
import 'leaflet-contextmenu';

// interface LeafletMapWithMenu extends Leaflet.Map {
//   contextmenu?: LeafletContextMenu;
// }
// interface LeafletContextMenu {
//   hide: () => void;
// }

export interface MarkerIdOPtions {
  title?: string;
  lat?: number;
  lng?: number;
  className?: string;
  id?: number;
  connectedTo?: ConnectedStation[];
  markerIconSize?: number[];
  markerIconAnchor?: number[];
}

export class PolylineId extends Leaflet.Polyline {
  id: number;
  isTemp?: boolean;
  dirty?: boolean;

  constructor(
    latlngs: Leaflet.LatLngExpression[],
    options?: Leaflet.PolylineOptions,
    id?: number,
    isTemp?: boolean,
  ) {
    super(latlngs, options);
    this.id = id || -1;
    this.isTemp = isTemp;
  }
}

export class MarkerId extends Leaflet.Marker {
  id: number;
  linesOut: PolylineId[];
  linesTo: PolylineId[];
  linesMap?: Map<number, PolylineId>;
  name: string;

  constructor(
    latlng: Leaflet.LatLngExpression,
    options: Leaflet.MarkerOptions,
    id?: number,
    name?: string,
    linesOut?: PolylineId[],
    linesTo?: PolylineId[],
  ) {
    super(latlng, options);
    this.id = id || -1;
    this.name = name || '';
    this.linesOut = linesOut || [];
    this.linesTo = linesTo || [];
  }
}

export function arrayDeleteItem(array: unknown[], item: unknown): void {
  const index = array.indexOf(item);
  if (index > -1) array.splice(index, 1);
}

export function removeClassFromAllMarkers(
  map: Leaflet.Map,
  className: string,
): void {
  map.eachLayer((layer) => {
    if (layer instanceof Leaflet.Marker) {
      const markerElement = layer.getElement();
      if (markerElement && markerElement.classList.contains(className)) {
        markerElement.classList.remove(className);
      }
    }
  });
}

export const includesIn = (
  segments: Leaflet.Polyline[],
  start: [number, number],
  end: [number, number],
): boolean => {
  if (segments.length === 0) return false;
  return segments.some((segment) => {
    const pts = segment.getLatLngs() as Leaflet.LatLng[];
    const startLatLng = new Leaflet.LatLng(start[0], start[1]);
    const endLatLng = new Leaflet.LatLng(end[0], end[1]);
    const isMatch =
      (pts[0].equals(startLatLng) && pts[1].equals(endLatLng)) ||
      (pts[0].equals(endLatLng) && pts[1].equals(startLatLng));

    return isMatch;
  });
};

export function arraysIDEqual(arr1: number[], arr2: number[]): boolean {
  if (arr1.length !== arr2.length) {
    return false;
  }

  const sortedArr1 = arr1.slice().sort((a, b) => a - b);
  const sortedArr2 = arr2.slice().sort((a, b) => a - b);

  for (let i = 0; i < sortedArr1.length; i++) {
    if (sortedArr1[i] !== sortedArr2[i]) {
      return false;
    }
  }

  return true;
}
