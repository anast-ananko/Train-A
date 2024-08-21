import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class StorageService {
  saveData = (key: string, data: unknown, useSessionStorage = false): void => {
    const storage = useSessionStorage ? sessionStorage : localStorage;
    storage.setItem(key, JSON.stringify(data));
  };

  getData = <T>(key: string, useSessionStorage = false): T | null => {
    const storage = useSessionStorage ? sessionStorage : localStorage;
    const savedData = storage.getItem(key);
    try {
      return savedData ? (JSON.parse(savedData) as T) : null;
    } catch (err) {
      console.error(`Error parsing JSON: ${err}`);
      this.removeData(key, useSessionStorage);
      console.log(`The invalid key "${key}" has been deleted`);
      return null;
    }
  };

  removeData = (key: string, useSessionStorage = false): void => {
    const storage = useSessionStorage ? sessionStorage : localStorage;
    storage.removeItem(key);
  };
}
