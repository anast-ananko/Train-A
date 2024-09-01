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

export interface ArcgisResponse {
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

export interface ApiRailways {
  station1: number;
  station2: number;
  distance: number;
  id: number;
}

export interface ApiStation {
  id: number;
  city: string;
  latitude: number;
  longitude: number;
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
