import * as Leaflet from 'leaflet';

export const MAP_OPTIONS = {
  newStationName: 'New Station',
  urlTemplate: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
  attribution: '&copy; OpenStreetMap contributors',
  zoomDefault: 2,
  centerDefault: { lat: 41.89921, lng: 12.489395 },
  colors: { primary: '#dd0000', secondary: '#2444af' },
  lineWeight: { thin: 1, thick: 3 },
  lineDashArray: [14, 6],
  class: {
    activeMarker: 'map-active-marker',
    existMarker: 'map-exist-station',
    newMarker: 'map-new-station',
    lineExist: 'map-line-exist',
    lineNew: 'map-line-new',
  },
  markerHtml: '<div></div>',
  markerIconSize: { primary: [24, 24], secondary: [18, 18] },
  markerIconAnchor: { primary: [12, 12], secondary: [9, 9] },
  taigaUIListBatchSizeMax: 15,
  taigaUIListLoadDelay: 200,
  loadTimeout: 10000,
};

export interface LeafletMapOptionsInit {
  zoom?: number;
  center?: { lat: number; lng: number };
  contextmenu?: boolean;
  contextmenuWidth?: number;
  contextmenuItems?: ContextmenuItem[];
}

export type ContextmenuItem =
  | {
      text: string;
      callback: (e: Leaflet.LeafletMouseEvent) => void;
      hideOnSelect?: boolean;
    }
  | '-';

const getTileLayer = (): Leaflet.Layer[] => {
  return [
    new Leaflet.TileLayer(MAP_OPTIONS.urlTemplate, {
      attribution: MAP_OPTIONS.attribution,
    }),
  ];
};

export const getLeafletMapOptions = (
  options: LeafletMapOptionsInit = {},
): Leaflet.MapOptions => {
  const {
    zoom = MAP_OPTIONS.zoomDefault,
    center = MAP_OPTIONS.centerDefault,
    contextmenuWidth,
    contextmenuItems = [],
  } = options;
  return {
    layers: getTileLayer(),
    zoom,
    center: new Leaflet.LatLng(center.lat, center.lng),
    contextmenu: true,
    contextmenuWidth,
    contextmenuItems,
  } as Leaflet.MapOptions;
};
