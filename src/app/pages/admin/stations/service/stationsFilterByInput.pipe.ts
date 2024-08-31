import { Pipe, PipeTransform } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Station } from '../stations.model';

@Pipe({
  name: 'stationFilterByInput',
  standalone: true,
})
export class StationFilterByInputPipe implements PipeTransform {
  transform(
    items$: Observable<Station[]>,
    filter: string,
  ): Observable<Station[]> {
    if (!items$) return items$;

    return items$.pipe(
      map((items) => {
        const filteredItems = items.filter((item) =>
          item.city.toLowerCase().includes(filter.toLowerCase()),
        );
        return filteredItems.length > 0 ? filteredItems : items;
      }),
    );
  }
}
