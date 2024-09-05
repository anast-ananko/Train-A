import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { FetchClient } from '../../../../core/services/fetch/fetchClient.service';
import { FetchResult } from '../../../../core/services/fetch/fetch.model';
import {
  Station,
  ApiStation,
  MinStation,
  MatchStationData,
  ArcgisAddress,
  ArcgisLocation,
  PhotonResponse,
  Suggestion,
} from '../stations.model';
import { IndexDBService } from './indexDB.service';

const LOAD_CONFIG = {
  delay: 50,
  chunkSize: 10,
};

@Injectable({
  providedIn: 'root',
})
export class SearchHintService {
  private stationHintMap: Map<string, MatchStationData> | null = null;
  readonly hintSubject = new BehaviorSubject<string[]>([]);
  private stationsMin: MinStation[] | null = null;
  private readonly tempMinStation = (id: number): MinStation => {
    return {
      id,
      city: `city${id}`,
      latitude: 0,
      longitude: 0,
    };
  };
  // private isRsDbValid: boolean = false;
  // readonly stationsSubject = new BehaviorSubject<ApiStation[]>([]);

  constructor(
    private readonly fetchClient: FetchClient,
    private readonly indexDBService: IndexDBService,
  ) {}

  private getHintArray(): string[] {
    if (!this.stationHintMap) return [];
    return Array.from(this.stationHintMap.values())
      .filter((data) => data.matchName !== undefined)
      .map((val) => val.matchName) as string[];
  }

  getMinStation(id: number): MinStation {
    if (this.stationsMin) {
      const stat = this.stationsMin.find((minStation) => minStation.id === id);
      return stat || this.tempMinStation(id);
    }
    if (this.stationHintMap) {
      const keys = Array.from(this.stationHintMap.keys());
      this.stationsMin = Array.from(this.stationHintMap.values()).map(
        (data, index) => {
          return {
            id: data.station,
            city: keys[index],
            longitude: data.lng,
            latitude: data.lat,
          };
        },
      );
      return this.getMinStation(id);
    }
    return this.tempMinStation(id);
  }

  matchName(name: string): string {
    if (!this.stationHintMap) return name;
    const matchName = this.stationHintMap.get(name)?.matchName;
    return matchName || name;
  }

  getLocation(name?: string): Suggestion | undefined {
    if (!this.stationHintMap || !name) return undefined;
    const values = Array.from(this.stationHintMap.values());
    for (let i = 0; i < this.stationHintMap.size - 1; i++) {
      const station = values[i];
      if (station.matchName === name)
        return {
          name,
          lat: station.lat,
          lng: station.lng,
        };
    }
    const keys = Array.from(this.stationHintMap.keys());
    for (let i = 0; i < this.stationHintMap.size - 1; i++) {
      const station = this.stationHintMap.get(keys[i]);
      if (station && keys[i] === name)
        return {
          name,
          lat: station.lat,
          lng: station.lng,
        };
    }
    return undefined;
  }

  async getCityNameArcgis(
    lat: number,
    lon: number,
  ): Promise<FetchResult<ArcgisAddress>> {
    return this.fetchClient.fetch<ArcgisAddress>(
      'https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/reverseGeocode',
      {
        params: {
          location: `${lon},${lat}`,
          langCode: 'en',
          outSR: '',
          forStorage: false,
          f: 'pjson',
        },
      },
    );
  }

  async getLocationArcgis(searchQuery: string): Promise<Suggestion[]> {
    if (!searchQuery) return Promise.resolve([]);
    return this.fetchClient
      .fetch<ArcgisLocation>(
        'https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates',
        {
          params: {
            f: 'json',
            SingleLine: searchQuery,
            outFields: 'Match_addr,Addr_type',
            maxLocations: 10,
            outSR: '4326',
          },
        },
      )
      .then((result) => {
        if (result.data) {
          const { data } = result;
          const uniqueResults = Array.from(
            new Set(data.candidates.map((candidate) => candidate.address)),
          )
            .map((address) =>
              data.candidates.find(
                (candidate) => candidate.address === address,
              ),
            )
            .filter(
              (candidate): candidate is ArcgisLocation['candidates'][0] =>
                candidate !== undefined,
            );
          return uniqueResults
            .sort((a, b) => (b?.score ?? 0) - (a?.score ?? 0))
            .map((candidate) => {
              return {
                name: candidate.address,
                lat: candidate.location.y,
                lng: candidate.location.x,
              };
            })
            .slice(0, 5);
        }
        console.error(result.error);
        return [];
      });
  }

  async getLocationPhoton(searchQuery: string): Promise<Suggestion[]> {
    if (!searchQuery) return Promise.resolve([]);
    return this.fetchClient
      .fetch<PhotonResponse>('https://photon.komoot.io/api', {
        params: { q: searchQuery },
        // timeout: 10000,
      })
      .then((result) => {
        const suggestions: Suggestion[] = [];
        if (result.data) {
          if (result.data.features) {
            const uniqueNames = new Set<string>();
            const numberPattern = /\d/;
            result.data.features.forEach((feature) => {
              const { name, type } = feature.properties;
              const { coordinates } = feature.geometry;

              if (
                (type === 'city' || type === 'town' || type === 'village') &&
                !uniqueNames.has(name) &&
                !numberPattern.test(name)
              ) {
                uniqueNames.add(name);
                suggestions.push({
                  name,
                  lat: coordinates[0],
                  lng: coordinates[1],
                });
              }
            });
          }
        } else if (result.error) {
          console.error(result.error);
        }
        return suggestions;
      });
  }

  private async getStations(): Promise<FetchResult<ApiStation[]>> {
    return this.fetchClient.fetch<ApiStation[]>('/api/station');
  }

  async getHint(): Promise<Map<string, MatchStationData>> {
    if (this.stationHintMap) return Promise.resolve(this.stationHintMap);
    const isRsDbValid = await this.indexDBService.isRsDbCalculated();
    this.stationHintMap = await this.indexDBService.getMatchNames();

    if (this.stationHintMap) {
      if (this.stationHintMap.size > 0)
        this.hintSubject.next(this.getHintArray());
      if (isRsDbValid) return Promise.resolve(this.stationHintMap);
    }

    await this.indexDBService.patchCarriageNames();

    if (!this.stationHintMap) this.stationHintMap = new Map();

    const stationsResult = await this.getStations();
    const stations = stationsResult.data;
    if (!stations || stationsResult.error)
      return Promise.reject(stationsResult.error);
    this.stationsMin = stations;
    this.hintSubject.next(this.getHintArray()); // for only for trip subs

    const delay = (ms: number): unknown =>
      new Promise((resolve): void => {
        setTimeout(resolve, ms);
      });

    //-------------------
    let stationHintMapSize = this.stationHintMap.size;
    let index = 0;

    const processChunks = async (chunks: ApiStation[][]): Promise<void> => {
      if (chunks.length === 0) return;
      index++;
      const chunk = chunks.shift();
      if (chunk) {
        await Promise.all(chunk.map((station) => this.processStation(station)));
        console.log(`SearchHintService: loading chunk ${index}`);
        if (
          this.stationHintMap &&
          this.stationHintMap.size !== stationHintMapSize
        ) {
          stationHintMapSize = this.stationHintMap.size;
          await this.indexDBService.setMatchNames(this.stationHintMap, false);
        }
        await delay(LOAD_CONFIG.delay);
        await processChunks(chunks);
      }
    };

    //-------------------
    const stationsFilter = stations.filter((station) => {
      const cache = this.stationHintMap?.get(station.city);
      return !(
        cache &&
        cache.station === station.id &&
        cache.lat === station.latitude &&
        cache.lng === station.longitude
      );
    });

    const chunks: ApiStation[][] = [];
    for (let i = 0; i < stationsFilter.length; i += LOAD_CONFIG.chunkSize) {
      chunks.push(stationsFilter.slice(i, i + 10));
    }

    await processChunks(chunks);
    console.log(`SearchHintService: all chunks are loaded`);
    await this.indexDBService.setMatchNames(this.stationHintMap);
    await this.indexDBService.setRsDbCalculated();
    console.log('SearchHintService: Data for all stations has been saved');
    return Promise.resolve(this.stationHintMap);
  }

  async processStation(station: ApiStation, save = false): Promise<void> {
    const result = await this.getCityNameArcgis(
      station.latitude,
      station.longitude,
    );
    const res = result.data;

    if (res) {
      const stationData: MatchStationData = {
        station: station.id,
        lat: station.latitude,
        lng: station.longitude,
      };
      const { address } = res;
      let stationName: string | undefined;
      if (address.City) {
        const city = address.City;
        if (city) stationName = city; // address.Region ||
        if (stationName) {
          stationData.matchName = stationName;
          this.hintSubject.next(this.getHintArray());
        }
      }
      this.stationHintMap?.set(station.city, stationData);
      if (save && this.stationHintMap && stationName) {
        console.log(`SearchHintService: Station data updated (${stationName})`);
        this.indexDBService.addMatchName(station as Station, stationName);
        this.hintSubject.next(this.getHintArray());
      }
    }
  }

  async addCustom(station: Station, save = false): Promise<void> {
    if (this.stationHintMap) {
      this.stationHintMap.set(station.city, {
        station: station.id,
        lat: station.latitude,
        lng: station.longitude,
        matchName: station.city,
      });
      if (save) {
        await this.indexDBService.addMatchName(station, station.city);
        console.log(`"${station.city}" has been added to the database.`);
      }
      this.hintSubject.next(this.getHintArray());
    }
  }

  async removeCustom(oldName: string): Promise<void> {
    if (this.stationHintMap) {
      this.stationHintMap.delete(oldName);
      await this.indexDBService.deleteMatchNames(oldName);
      this.hintSubject.next(this.getHintArray());
      console.log(`"${oldName}" data has been removed from the database`);
    }
  }
}
