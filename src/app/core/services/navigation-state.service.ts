import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class NavigationStateService {
  quickBack?: boolean;
  private readonly history: string[] = [];

  addUrl(url: string): void {
    if (this.history[this.history.length - 1] === url) return;
    this.history.push(url);
    if (this.history.length > 30) {
      this.history.shift();
    }
  }

  getPreviousUrl(): string | null {
    return this.history.length > 1
      ? this.history[this.history.length - 2]
      : null;
  }

  goBack(): string | undefined {
    if (this.history.length > 1) {
      this.history.pop();
      const previousUrl = this.history.pop();
      return previousUrl;
    }
    return undefined;
  }
}
