import { Injectable } from '@angular/core';
import {
  Station,
  MatchStationData,
  ApiRailways,
  UserOrder,
} from '../stations.model';
import { arrayDeleteItem } from '../leaflet/leaflet.extend';

function degreesToRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}

const earthRadius = 6371; // Radius of the Earth in kilometers

function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
  round = true,
): number {
  const deltaLat = degreesToRadians(lat2 - lat1); // deg2rad below
  const deltaLon = degreesToRadians(lon2 - lon1);
  const a =
    Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2) +
    Math.cos(degreesToRadians(lat1)) *
      Math.cos(degreesToRadians(lat2)) *
      Math.sin(deltaLon / 2) *
      Math.sin(deltaLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = earthRadius * c; // Distance in km
  return round ? Math.ceil(distance) : distance;
}

const dbNames = {
  rsschool: 'rsschool@train-a',
  matchDb: 'rsschool@train-extend',
  patchData: {
    email: 'patch@patch-a9e1e6e0a4ae6f6e.com',
    name: 'Patch',
    role: 'user',
    passHash: 'empty',
  },
};

@Injectable({
  providedIn: 'root',
})
export class IndexDBService {
  db: IDBDatabase | null = null; // rsschool db
  matchDb: IDBDatabase | null = null; // matchDb db

  private async openRsDb(): Promise<void> {
    if (!this.db) {
      try {
        this.db = await new Promise<IDBDatabase>((resolve, reject): void => {
          const openRequest = indexedDB.open(dbNames.rsschool);
          openRequest.onsuccess = (): void => resolve(openRequest.result);
          openRequest.onerror = (): void => reject(openRequest.error);
        });
      } catch (error) {
        console.error('Error opening database:', error);
        throw error;
      }
    }
  }

  private async openMatchDb(): Promise<void> {
    return new Promise<void>((resolve, reject): void => {
      const openRequest = indexedDB.open(dbNames.matchDb, 2);

      openRequest.onupgradeneeded = (): void => {
        const db = openRequest.result;
        if (!db.objectStoreNames.contains('matchStations')) {
          db.createObjectStore('matchStations', {
            keyPath: 'id',
          });
        }
        if (!db.objectStoreNames.contains('orders')) {
          db.createObjectStore('orders', {
            keyPath: 'id',
          });
        }
      };

      openRequest.onsuccess = (): void => {
        this.matchDb = openRequest.result;
        resolve();
      };
      openRequest.onerror = (): void => reject(openRequest.error);
    });
  }

  private async deleteMatchDb(dbName = dbNames.matchDb): Promise<void> {
    return new Promise<void>((resolve, reject): void => {
      const deleteRequest = indexedDB.deleteDatabase(dbName);

      deleteRequest.onsuccess = (): void => {
        resolve();
        this.matchDb = null;
      };
      deleteRequest.onerror = (): void => reject(deleteRequest.error);
      deleteRequest.onblocked = (): void => {
        console.warn('Database deletion is blocked');
        reject(new Error('Database deletion is blocked'));
      };
    });
  }

  async isRsDbCalculated(): Promise<boolean> {
    if (!this.db) await this.openRsDb();
    if (!this.db) return Promise.reject(new Error('Error opening database'));

    return new Promise<boolean>((resolve, reject): void => {
      if (!this.db) {
        reject(new Error('Database deletion is blocked'));
      } else {
        const transaction = this.db.transaction('users', 'readonly');
        const usersStore = transaction.objectStore('users');
        const index = usersStore.index('email');
        const request = index.get(dbNames.patchData.email);

        request.onsuccess = (): void => {
          resolve(!!request.result);
        };

        request.onerror = (): void => reject(request.error);
      }
    });
  }

  async setRsDbCalculated(): Promise<void> {
    if (!this.db) await this.openRsDb();
    if (!this.db) return Promise.reject(new Error('Error opening database'));

    return new Promise<void>((resolve, reject): void => {
      if (!this.db) {
        reject(new Error('Database deletion is blocked'));
      } else {
        const transaction = this.db.transaction('users', 'readwrite');
        const usersStore = transaction.objectStore('users');
        const index = usersStore.index('email');
        const checkRequest = index.get(dbNames.patchData.email);

        checkRequest.onsuccess = (): void => {
          if (checkRequest.result) {
            resolve();
          } else {
            const addRequest = usersStore.add(dbNames.patchData);
            addRequest.onsuccess = (): void => resolve();
            addRequest.onerror = (): void => reject(addRequest.error);
          }
        };

        checkRequest.onerror = (): void => reject(checkRequest.error);
      }
    });
  }

  async getMatchNames(
    closeDB = true,
    error = false,
  ): Promise<Map<string, MatchStationData> | null> {
    if (!this.matchDb) await this.openMatchDb();
    if (!this.matchDb)
      return Promise.reject(new Error('Error opening database'));
    if (!this.matchDb.objectStoreNames.contains('matchStations')) {
      await this.deleteMatchDb();
      if (!error) return this.getMatchNames(closeDB, true);
      return Promise.reject(new Error('Database is broken'));
    }

    return new Promise<Map<string, MatchStationData> | null>(
      (resolve, reject): void => {
        const transaction = this.matchDb!.transaction(
          'matchStations',
          'readonly',
        );
        const store = transaction.objectStore('matchStations');
        const request = store.getAll();

        request.onsuccess = (): void => {
          const result = new Map<string, MatchStationData>();
          request.result.forEach((item) => {
            result.set(item.id, item);
          });
          if (closeDB) this.closeMatchDB();
          resolve(result);
        };

        request.onerror = (): void => {
          if (closeDB) this.closeMatchDB();
          reject(request.error);
        };
      },
    );
  }

  async deleteMatchNames(oldNameKey: string, closeDB = true): Promise<void> {
    if (!this.matchDb) await this.openMatchDb();
    if (!this.matchDb)
      return Promise.reject(new Error('Error opening database'));

    return new Promise<void>((resolve, reject): void => {
      const transaction = this.matchDb!.transaction(
        'matchStations',
        'readwrite',
      );
      const store = transaction.objectStore('matchStations');
      store.delete(oldNameKey);
      transaction.oncomplete = (): void => {
        if (closeDB) this.closeMatchDB();
        resolve();
      };
      transaction.onerror = (): void => {
        if (closeDB) this.closeMatchDB();
        reject(transaction.error);
      };
    });
  }

  async addMatchName(
    station: Station,
    matchName: string,
    closeDB = true,
  ): Promise<void> {
    if (!this.matchDb) await this.openMatchDb();
    if (!this.matchDb)
      return Promise.reject(new Error('Error opening database'));

    return new Promise<void>((resolve, reject): void => {
      const deleteTransaction = this.matchDb!.transaction(
        'matchStations',
        'readwrite',
      );
      const deleteStore = deleteTransaction.objectStore('matchStations');
      const deleteRequest = deleteStore.delete(station.city);
      deleteRequest.onsuccess = (): void => {
        const addTransaction = this.matchDb!.transaction(
          'matchStations',
          'readwrite',
        );
        const addStore = addTransaction.objectStore('matchStations');
        addStore.put({
          id: station.city,
          station: station.id,
          lat: station.latitude,
          lng: station.longitude,
          matchName,
        });

        addTransaction.oncomplete = (): void => {
          if (closeDB) this.closeMatchDB();
          resolve();
        };
        addTransaction.onerror = (err): void => {
          console.error(err);
          if (closeDB) this.closeMatchDB();
          reject(addTransaction.error);
        };
      };

      deleteTransaction.onerror = (err): void => {
        console.error(err);
        if (closeDB) this.closeMatchDB();
        reject(deleteTransaction.error);
      };
    });
  }

  async writeOrder(
    userId: string,
    data: UserOrder,
    closeDB = true,
  ): Promise<void> {
    if (!this.matchDb) await this.openMatchDb();
    if (!this.matchDb)
      return Promise.reject(new Error('Error opening database'));

    return new Promise<void>((resolve, reject): void => {
      const transaction = this.matchDb!.transaction('orders', 'readwrite');
      const store = transaction.objectStore('orders');
      const request = store.get(userId);

      request.onsuccess = (): void => {
        const existingData = request.result;
        if (existingData) {
          const orders = existingData.value;
          const index = orders.findIndex(
            (order: UserOrder) => order.rideId === data.rideId,
          );
          if (index !== -1) {
            orders[index] = data;
          } else {
            orders.push(data);
          }
          store.put({ id: userId, value: orders });
        } else {
          store.add({ id: userId, value: [data] });
        }
      };

      request.onerror = (): void => {
        if (closeDB) this.closeMatchDB();
        reject(request.error);
      };

      transaction.oncomplete = (): void => {
        if (closeDB) this.closeMatchDB();
        resolve();
      };
      transaction.onerror = (): void => {
        if (closeDB) this.closeMatchDB();
        reject(transaction.error);
      };
    });
  }

  async readOrder(userId: string, closeDB = true): Promise<UserOrder[]> {
    if (!this.matchDb) await this.openMatchDb();
    if (!this.matchDb)
      return Promise.reject(new Error('Error opening database'));

    return new Promise<UserOrder[]>((resolve, reject): void => {
      const transaction = this.matchDb!.transaction('orders', 'readonly');
      const store = transaction.objectStore('orders');
      const request = store.get(userId);

      request.onsuccess = (): void => {
        const existingData = request.result;
        if (closeDB) this.closeMatchDB();
        if (existingData) {
          resolve(existingData.value);
        } else {
          resolve([]);
        }
      };

      request.onerror = (): void => {
        if (closeDB) this.closeMatchDB();
        reject(request.error);
      };

      transaction.oncomplete = (): void => {
        if (closeDB) this.closeMatchDB();
      };
      transaction.onerror = (): void => {
        if (closeDB) this.closeMatchDB();
        reject(transaction.error);
      };
    });
  }

  async readAllOrders(
    closeDB = true,
  ): Promise<{ [userId: string]: UserOrder[] }> {
    if (!this.matchDb) await this.openMatchDb();
    if (!this.matchDb)
      return Promise.reject(new Error('Error opening database'));

    return new Promise<{ [userId: string]: UserOrder[] }>(
      (resolve, reject): void => {
        const transaction = this.matchDb!.transaction('orders', 'readonly');
        const store = transaction.objectStore('orders');
        const request = store.getAll();

        request.onsuccess = (): void => {
          const allData = request.result;
          const result: { [userId: string]: UserOrder[] } = {};

          allData.forEach((entry: { id: string; value: UserOrder[] }) => {
            result[entry.id] = entry.value;
          });

          if (closeDB) this.closeMatchDB();
          resolve(result);
        };

        request.onerror = (): void => {
          if (closeDB) this.closeMatchDB();
          reject(request.error);
        };

        transaction.oncomplete = (): void => {
          if (closeDB) this.closeMatchDB();
        };
        transaction.onerror = (): void => {
          if (closeDB) this.closeMatchDB();
          reject(transaction.error);
        };
      },
    );
  }

  async setMatchNames(
    data: Map<string, MatchStationData>,
    clearStore: boolean = true,
    closeDB = true,
  ): Promise<void> {
    if (!this.matchDb) await this.openMatchDb();
    if (!this.matchDb)
      return Promise.reject(new Error('Error opening database'));

    return new Promise<void>((resolve, reject): void => {
      const transaction = this.matchDb!.transaction(
        'matchStations',
        'readwrite',
      );
      const store = transaction.objectStore('matchStations');

      if (clearStore) {
        store.clear();
      }
      data.forEach((value, key) => {
        store.put({ id: key, ...value });
      });

      transaction.oncomplete = (): void => {
        if (closeDB) this.closeMatchDB();
        resolve();
      };
      transaction.onerror = (): void => {
        if (closeDB) this.closeMatchDB();
        reject(transaction.error);
      };
    });
  }

  async updateStation(station: Station, closeDB = true): Promise<void> {
    if (!this.db) await this.openRsDb();
    if (!this.db) return Promise.reject(new Error('Error opening database'));
    const transaction = this.db.transaction(
      ['stations', 'railways'],
      'readwrite',
    );
    const stationStore = transaction.objectStore('stations');
    const railwaysStore = transaction.objectStore('railways');
    const oldStation = await new Promise<Station | undefined>(
      (resolve, reject): void => {
        const request = stationStore.get(station.id);
        request.onsuccess = (): void => resolve(request.result);
        request.onerror = (): void => reject(request.error);
      },
    );

    if (!oldStation) return Promise.reject(new Error('Station not found'));

    // 1. Update stationStore:
    //-----------------------------------------------------------------
    await new Promise<void>((resolve, reject): void => {
      const putRequest = stationStore.put({
        city: station.city,
        latitude: station.latitude,
        longitude: station.longitude,
        id: station.id,
      });
      putRequest.onsuccess = (): void => resolve();
      putRequest.onerror = (): void => reject(putRequest.error);
    });

    // 2. Update railwaysStore:
    //-----------------------------------------------------------------
    const ra1: ApiRailways[] = await new Promise<ApiRailways[]>(
      (resolve, reject): void => {
        const request = railwaysStore
          .index('station1')
          .getAll(IDBKeyRange.only(station.id));
        request.onsuccess = (): void => resolve(request.result);
        request.onerror = (): void => reject(request.error);
      },
    );

    const ra2: ApiRailways[] = await new Promise<ApiRailways[]>(
      (resolve, reject): void => {
        const request = railwaysStore
          .index('station2')
          .getAll(IDBKeyRange.only(station.id));
        request.onsuccess = (): void => resolve(request.result);
        request.onerror = (): void => reject(request.error);
      },
    );

    // 2.1. Delete unused connections:
    //-----------------------------------------------------------------
    const relations = station.connectedTo.map((val) => val.id);
    const idsToDelete = ra1
      .map((v) => v.station2)
      .concat(ra2.map((v) => v.station1))
      .filter((id) => !relations.includes(id));

    const deletePromises = idsToDelete.map(async (id) => {
      let ra: ApiRailways | undefined;
      ra = ra1.find((v) => v.station2 === id);
      if (ra) {
        const raId = ra.id;
        await new Promise<void>((resolve, reject): void => {
          const deleteRequest = railwaysStore.delete(raId);
          deleteRequest.onsuccess = (): void => {
            arrayDeleteItem(ra1, ra);
            resolve();
          };
          deleteRequest.onerror = (): void => reject(deleteRequest.error);
        });
      }
      ra = ra2.find((v) => v.station1 === id);
      if (ra) {
        const raId = ra.id;
        await new Promise<void>((resolve, reject): void => {
          const deleteRequest = railwaysStore.delete(raId);
          deleteRequest.onsuccess = (): void => {
            arrayDeleteItem(ra2, ra);
            resolve();
          };
          deleteRequest.onerror = (): void => reject(deleteRequest.error);
        });
      }
    });

    await Promise.all(deletePromises);

    // 2.2. Update exist connections:
    //-----------------------------------------------------------------
    const updateRailways = async (
      railways: ApiRailways[],
      stationKey: 'station1' | 'station2',
    ): Promise<void> => {
      const promises = railways.map(async (railway) => {
        const otherStationId =
          railway[stationKey === 'station1' ? 'station2' : 'station1'];
        const otherStation = await new Promise<Station | undefined>(
          (resolve, reject): void => {
            const request = stationStore.get(otherStationId);
            request.onsuccess = (): void => resolve(request.result);
            request.onerror = (): void => reject(request.error);
          },
        );
        if (otherStation) {
          railway.distance = calculateDistance(
            stationKey === 'station1'
              ? station.latitude
              : otherStation.latitude,
            stationKey === 'station1'
              ? station.longitude
              : otherStation.longitude,
            stationKey === 'station1'
              ? otherStation.latitude
              : station.latitude,
            stationKey === 'station1'
              ? otherStation.longitude
              : station.longitude,
          );
          await new Promise<void>((resolve, reject): void => {
            const putRequest = railwaysStore.put(railway);
            putRequest.onsuccess = (): void => resolve();
            putRequest.onerror = (): void => reject(putRequest.error);
          });
        }
      });
      await Promise.all(promises);
    };

    await Promise.all([
      updateRailways(ra1, 'station1'),
      updateRailways(ra2, 'station2'),
    ]);

    // 2.3. Add new connections:
    //-----------------------------------------------------------------
    const addNewRailways = async (): Promise<void> => {
      const promises = station.connectedTo.map(async (connected) => {
        const isExistInRa1 = ra1.find((val) => val.station2 === connected.id);
        const isExistInRa2 = ra2.find((val) => val.station1 === connected.id);
        if (!isExistInRa1 && !isExistInRa2) {
          const subStation = await new Promise<Station | undefined>(
            (resolve, reject): void => {
              const request = stationStore.get(connected.id);
              request.onsuccess = (): void => resolve(request.result);
              request.onerror = (): void => reject(request.error);
            },
          );
          if (subStation) {
            const lat1 = subStation.latitude;
            const lon1 = subStation.longitude;
            const lat2 = station.latitude;
            const lon2 = station.longitude;
            const distance = calculateDistance(lat1, lon1, lat2, lon2);
            await new Promise<void>((resolve, reject): void => {
              const addRequest = railwaysStore.add({
                station1: Number(connected.id),
                station2: Number(station.id),
                distance,
              });
              addRequest.onsuccess = (): void => resolve();
              addRequest.onerror = (): void => reject(addRequest.error);
            });
          }
        }
      });
      await Promise.all(promises);
    };
    await addNewRailways();

    if (closeDB) this.closeRsDB();
    return Promise.resolve();
  }

  async patchCarriageNames(): Promise<void> {
    if (!this.db) await this.openRsDb();
    if (!this.db) return Promise.reject(new Error('Error opening database'));

    return new Promise<void>((resolve, reject): void => {
      if (!this.db) {
        reject(new Error('Database deletion is blocked'));
      } else {
        const transaction = this.db.transaction('carriages', 'readwrite');
        const carriagesStore = transaction.objectStore('carriages');

        const request = carriagesStore.openCursor();
        request.onsuccess = (event): void => {
          const cursor = (event.target as IDBRequest<IDBCursorWithValue>)
            .result;
          if (cursor) {
            const carriage = cursor.value;
            const match = carriage.code.match(/^carriage(\d+)$/);
            if (match && carriage.code === carriage.name) {
              const number = match[1];
              if (number === '1') {
                carriage.name = `${number}st class`;
              } else if (number === '2') {
                carriage.name = `${number}nd class`;
              } else if (number === '3') {
                carriage.name = `${number}rd class`;
              } else {
                carriage.name = `${number}th class`;
              }
              cursor.update(carriage);
            }
            cursor.continue();
          } else {
            resolve();
          }
        };

        request.onerror = (): void => {
          reject(new Error('Error iterating over carriages'));
        };
      }
    });
  }

  private closeRsDB(): void {
    if (!this.db) return;
    try {
      this.db.close();
    } catch {
      // empty
    }
    this.db = null;
  }

  private closeMatchDB(): void {
    if (!this.matchDb) return;
    this.matchDb.close();
    this.matchDb = null;
  }
}
