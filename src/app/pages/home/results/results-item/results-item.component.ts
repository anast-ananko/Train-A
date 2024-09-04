import {
  ChangeDetectionStrategy,
  Component,
  Input,
  inject,
  ViewChild,
  TemplateRef,
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { TuiIcon, TuiDialogContext, TuiDialogService } from '@taiga-ui/core';
import type { PolymorpheusContent } from '@taiga-ui/polymorpheus';
import { Router } from '@angular/router';
// import { RouterLink } from '@angular/router';
import { DetailService } from '../../search/services/detail.service';
import {
  Route,
  Carriage,
  Schedule,
  SegmentDetails,
  StationResponse,
} from '../../search/search.models';
import {
  getFormattedTime,
  getFormattedDate,
  getDuration,
} from '../../../../shared/helpers/date-utils';
import { getSegmentDetails } from '../../search/services/segment-details.utils';
import { SearchService } from '../../search/services/search.service';

@Component({
  selector: 'app-results-item',
  standalone: true,
  imports: [CommonModule, TuiIcon],
  templateUrl: './results-item.component.html',
  styleUrl: './results-item.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResultsItemComponent {
  private readonly dialogs = inject(TuiDialogService);
  @ViewChild('template') template!: TemplateRef<unknown>;

  @Input() route: Route | null = null;
  @Input() fromCity: string = '';
  @Input() toCity: string = '';
  @Input() fromStationId: number | null = null;
  @Input() toStationId: number | null = null;
  @Input() carriagesResults: Carriage[] = [];
  car: string | null = null;
  stations: StationResponse = [];

  getFormattedTime = getFormattedTime;
  getFormattedDate = getFormattedDate;
  getDuration = getDuration;

  constructor(
    private readonly searchService: SearchService,
    readonly detailService: DetailService,
    readonly router: Router,
  ) {}

  getSegmentDetails(schedule: Schedule): SegmentDetails | null {
    return getSegmentDetails(
      this.route,
      schedule,
      this.fromStationId!,
      this.toStationId!,
      this.carriagesResults,
      this.fromCity,
      this.toCity,
      this.stations,
    );
  }

  selectCarAndNavigate(details: SegmentDetails, priceKey: string): void {
    this.car = priceKey;
    this.detailService.detailSubject.next(details);
    this.router.navigate(['/trip', details.rideId], {
      queryParams: {
        from: this.fromStationId,
        to: this.toStationId,
        car: priceKey,
      },
    });
  }

  stationsRequest(schedule: Schedule): void {
    this.searchService.getStations().then((result) => {
      if (result.data) {
        this.stations = result.data;
      } else {
        console.error(result.error);
      }
      const segmentDetails = this.getSegmentDetails(schedule);
      console.log('>>>>>>>segmentDetails: ', segmentDetails);
      if (segmentDetails) {
        setTimeout(() => {
          this.showDialog(this.template, segmentDetails);
        }, 100);
      }
      // })
      // .then(() => {
      //   const segmentDetails = this.getSegmentDetails(schedule);
      //   console.log('>>>>>>>segmentDetails: ', segmentDetails);
      //   // if (segmentDetails) {
      //   //   this.showDialog(this.template, segmentDetails);
      //   // }
    });
  }

  protected showDialog(
    content: PolymorpheusContent<TuiDialogContext>,
    segmentDetails: SegmentDetails,
  ): void {
    this.dialogs
      .open(content, {
        data: { stations: segmentDetails.intermediateStations },
      })
      .subscribe();
    // console.log('Intermediate Stations: ', segmentDetails.intermediateStations);
  }
}
