import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { SegmentDetails } from '../search.models';

@Injectable({
  providedIn: 'root',
})
export class DetailService {
  readonly detailSubject = new BehaviorSubject<SegmentDetails | null>(null);
}
