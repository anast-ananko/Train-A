import { FormControl, FormArray, FormGroup } from '@angular/forms';

export interface Address {
  city?: string;
  town?: string;
  village?: string;
  county?: string;
  ISO3166_2_lvl6?: string;
  state?: string;
  ISO3166_2_lvl4?: string;
  country?: string;
  country_code?: string;
}

export interface NominatimResponse {
  place_id: number;
  licence: string;
  osm_type: string;
  osm_id: number;
  lat: string;
  lon: string;
  class: string;
  type: string;
  place_rank: number;
  importance: number;
  addresstype: string;
  name: string;
  display_name: string;
  address: Address;
  boundingbox: string[];
}

export interface ArcgisAddress {
  address: {
    Match_addr: string;
    LongLabel: string;
    ShortLabel: string;
    Addr_type: string;
    Type: string;
    PlaceName: string;
    AddNum: string;
    Address: string;
    Block: string;
    Sector: string;
    Neighborhood: string;
    District: string;
    City: string;
    MetroArea: string;
    Subregion: string;
    Region: string;
    RegionAbbr: string;
    Territory: string;
    Postal: string;
    PostalExt: string;
    CntryName: string;
    CountryCode: string;
    X: number;
    Y: number;
    InputX: number;
    InputY: number;
  };
  location: {
    x: number;
    y: number;
    spatialReference?: {
      wkid: number;
      latestWkid: number;
    };
  };
}

export interface ArcgisLocation {
  spatialReference: {
    wkid: number;
    latestWkid: number;
  };
  candidates: Array<{
    address: string;
    location: {
      x: number;
      y: number;
    };
    score: number;
    attributes: {
      [key: string]: unknown;
    };
  }>;
}

interface FeatureProperties {
  osm_type: string;
  osm_id: number;
  country: string;
  countrycode: string;
  osm_key: string;
  osm_value: string;
  name: string;
  type: string;
  city?: string;
  town?: string;
  village?: string;
}

interface Feature {
  type: string;
  properties: FeatureProperties;
  geometry: Geometry;
}

interface Geometry {
  type: string;
  coordinates: [number, number];
}

export interface PhotonResponse {
  features: Feature[];
}

export interface Suggestion {
  name: string;
  lat: number;
  lng: number;
}

export interface ApiRailways {
  station1: number;
  station2: number;
  distance: number;
  id: number;
}

export interface MinStation {
  id: number;
  city: string;
  latitude: number;
  longitude: number;
}

export interface ApiStation extends MinStation {
  connectedTo: ConnectedStation[];
}

export interface Station extends ApiStation {
  routers: number[];
}

export interface ApiRouters {
  path: number[];
  carriages: string[];
  id: number;
}

export interface ConnectedStation {
  id: number;
  distance?: number;
}

export interface StationsFormData {
  city: FormControl<string>;
  latitude: FormControl<number | null>;
  longitude: FormControl<number | null>;
  connectedStations: FormArray<StationsFormGroup>;
}

export type StationsFormGroup = FormGroup<StationFormControl>;

export interface StationFormControl {
  station: FormControl<Station | null>;
  stringControl: FormControl<string>;
}

export interface MatchStationData {
  station: number;
  matchName?: string;
  lat: number;
  lng: number;
}

export interface UserOrder {
  rideId: number;
  price: number;
  status: 'active' | 'rejected';
}
