import {
  Component,
  ChangeDetectionStrategy,
  OnInit,
  inject,
} from '@angular/core';
import { AsyncPipe, NgIf } from '@angular/common';
import {
  NonNullableFormBuilder,
  ReactiveFormsModule,
  AbstractControl,
  FormControl,
  Validators,
  ValidationErrors,
} from '@angular/forms';
import { LeafletModule } from '@asymmetrik/ngx-leaflet';
import * as Leaflet from 'leaflet';
import {
  TuiRoot,
  TuiLabel,
  TuiTextfield,
  TuiScrollbar,
  TuiButton,
  TuiError,
  TuiNumberFormat,
  TuiAlertService,
} from '@taiga-ui/core';
import {
  TuiInputModule,
  TuiComboBoxModule,
  TuiInputNumberModule,
  TuiTextfieldControllerModule,
} from '@taiga-ui/legacy';
import {
  TuiDataListWrapper,
  TuiStringifyContentPipe,
  TuiFieldErrorPipe,
  TuiSwitch,
  TUI_VALIDATION_ERRORS,
} from '@taiga-ui/kit';
import { passiveSupport } from 'passive-events-support/src/utils';
import { TuiValidator } from '@taiga-ui/cdk';
import { BehaviorSubject, Observable } from 'rxjs';
import { StationFilterByInputPipe } from './service/stationsFilterByInput.pipe';
import { FetchClient } from '../../../core/services/fetch/fetchClient.service';
import { printError } from '../../../core/services/errors/responce-error';
import { MAP_OPTIONS, getLeafletMapOptions } from './leaflet/leaflet.config';
import {
  MarkerId,
  PolylineId,
  MarkerIdOPtions,
  arrayDeleteItem,
  arraysIDEqual,
} from './leaflet/leaflet.extend';
import {
  latitudeValidator,
  longitudeValidator,
} from './leaflet/leaflet.validators';
import {
  NominatimResponse,
  ApiStation,
  ApiRouters,
  Station,
  StationsFormData,
  StationsFormGroup,
  ConnectedStation,
} from './stations.model';
import { focusElement } from './service/focusElement';
import { IndexDBService } from './service/indexDB.service';
import { SearchHintService } from './service/searchHint.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    TuiComboBoxModule,
    ReactiveFormsModule,
    TuiInputModule,
    TuiTextfield,
    TuiTextfieldControllerModule,
    TuiDataListWrapper,
    TuiStringifyContentPipe,
    TuiScrollbar,
    TuiRoot,
    TuiLabel,
    TuiSwitch,
    TuiInputNumberModule,
    TuiNumberFormat,
    TuiValidator,
    TuiError,
    TuiFieldErrorPipe,
    LeafletModule,
    TuiButton,
    StationFilterByInputPipe,
    AsyncPipe,
    NgIf,
  ],
  providers: [
    {
      provide: TUI_VALIDATION_ERRORS,
      useValue: {
        required: 'Field is required',
        invalidName: 'This station does not exist',
        duplicateConnected: 'This station has already been selected',
        duplicateName: 'A station with this name already exists',
      },
    },
  ],
  templateUrl: './stations.component.html',
  styleUrl: './stations.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StationsComponent implements OnInit {
  private map!: Leaflet.Map;
  private newStationMarker!: MarkerId;
  private selectedMarker?: MarkerId;
  selectedMakerDataChanged = false;
  private stationsLoaded = false;
  private updateControlsActive = false;
  private updateControlsDone = true;
  private waitNullCtrlIntervalId?: ReturnType<typeof setInterval>;
  private readonly cancelCtrlOperation: { status: boolean }[] = [];

  showTooltip = new FormControl(false);
  showConnectedLines = new FormControl(true);
  showExistingStations = new FormControl(true);
  infinity = Infinity;
  tuiNumberFormat = { precision: Infinity };

  private readonly itemsSubject = new BehaviorSubject<Station[]>([]);
  items$: Observable<Station[]> = this.itemsSubject.asObservable();
  validItems: Station[] = [];

  private readonly stationMarkersMap = new Map<number, MarkerId>(); // { stationID: MarkerId }
  private readonly stationNameMap = new Map<string, Station>(); // { stationName: Station }
  private readonly stationIdMap = new Map<number, Station>(); // { stationID: Station }
  private readonly routerMap = new Map<number, number[]>(); // { stationID: stationID[] }
  private readonly alerts = inject(TuiAlertService);

  inputTempValue = '';
  private readonly inputTempValues: (string | undefined | null)[] = [];

  readonly form = this.fb.group<StationsFormData>({
    city: this.fb.control('', [
      Validators.required,
      this.stationNameValidator.bind(this),
    ]),
    latitude: this.fb.control(null, [Validators.required, latitudeValidator]),
    longitude: this.fb.control(null, [Validators.required, longitudeValidator]),
    connectedStations: this.fb.array([this.createStationControl()]),
  });

  readonly leafleatOptions = getLeafletMapOptions({
    contextmenuItems: [
      {
        text: 'Center map here',
        callback: (e): void => {
          this.map.panTo(e.latlng);
        },
      },
      '-',
      {
        text: 'Zoom in',
        callback: (): void => {
          this.map.zoomIn();
        },
      },
      {
        text: 'Zoom out',
        callback: (): void => {
          this.map.zoomOut();
        },
      },
    ],
  });

  readonly submitName = (): string => {
    return this.selectedMarker === this.newStationMarker || !this.selectedMarker
      ? 'Create'
      : 'Update';
  };

  readonly buttonDeleteDisabled = (): boolean => {
    return !(!!this.selectedMarker && this.selectedMarker.id > 0);
  };

  readonly stringifyStations = (item?: Station | null): string =>
    item?.city || '';

  readonly stationConnectedValidator1 = (
    control: AbstractControl,
  ): ValidationErrors | null => {
    const parent = control.parent as StationsFormGroup;
    const index = this.form.controls.connectedStations.controls.findIndex(
      (ctrl) => ctrl === parent,
    );
    if (index > -1) {
      const inputValue = this.inputTempValues[index];
      if (inputValue && inputValue.length > 0) {
        const correctValue = this.stationNameMap.get(inputValue);
        if (correctValue) {
          return { duplicateConnected: true };
        }
      }
      const controlValue = control.value?.city;
      if (!controlValue || controlValue === '') return null;
      if (!this.isNameStationValid(controlValue)) {
        return { invalidName: true };
      }
    }
    return null;
  };

  stationNameValidator(control: AbstractControl): ValidationErrors | null {
    if (!control.value || this.selectedMarker !== this.newStationMarker)
      return null;
    if (this.isNameStationValid(control.value)) {
      return { duplicateName: true };
    }
    return null;
  }

  readonly stationConnectedValidator2 = (
    control: AbstractControl,
  ): ValidationErrors | null => {
    if (!control.value) return null;
    if (!this.isNameStationValid(control.value)) {
      return { invalidName: true };
    }
    return null;
  };

  readonly transformLines = (marker: MarkerId): void => {
    const pos = marker.getLatLng();
    marker.linesOut.forEach((line) => {
      const latLngs = line.getLatLngs() as Leaflet.LatLng[];
      if (latLngs[0].lat !== pos.lat || latLngs[0].lng !== pos.lng)
        latLngs[0] = pos;
      line.setLatLngs(latLngs);
    });
    marker.linesTo.forEach((line) => {
      const latLngs = line.getLatLngs() as Leaflet.LatLng[];
      if (latLngs[1].lat !== pos.lat || latLngs[1].lng !== pos.lng)
        latLngs[1] = pos;
      line.setLatLngs(latLngs);
    });
  };

  private readonly setDirtyPolyLine = (
    polyline: PolylineId,
    status: boolean,
  ): void => {
    polyline.dirty = status;
    polyline.setStyle({
      dashArray: polyline.dirty ? MAP_OPTIONS.lineDashArray : undefined,
      weight: polyline.dirty
        ? MAP_OPTIONS.lineWeight.thick
        : MAP_OPTIONS.lineWeight.thin,
      color: polyline.dirty
        ? MAP_OPTIONS.colors.primary
        : MAP_OPTIONS.colors.secondary,
    });
  };

  constructor(
    private readonly fetchClient: FetchClient,
    private readonly indexDBService: IndexDBService,
    private readonly fb: NonNullableFormBuilder,
    private readonly searchHintService: SearchHintService,
  ) {}

  ngOnInit(): void {
    this.loadStantions();
    this.searchHintService.getHint();
    /*
     * Below the lines to analyze the
     * passiveSupport settings check
     */

    // debug: true,
    // events: ['touchstart', 'touchmove', 'wheel'],

    passiveSupport({
      listeners: [
        {
          element:
            '.leaflet-control-zoom-out, .leaflet-control-zoom-in,' +
            '.leaflet-control-attribution, .leaflet-marker-icon',
          event: 'touchstart',
          prevented: true,
        },
        {
          element: '#map',
          event: 'touchstart',
          prevented: true,
        },
        {
          element: '#map',
          event: 'wheel',
          prevented: true,
        },
      ],
    });
  }

  get stations(): StationsFormData['connectedStations'] {
    return this.form.controls.connectedStations;
  }

  resetStations(): void {
    while (this.stations.length > 1) this.stations.removeAt(1);
    this.stations.reset();
    this.stations.controls[0].enable();
    this.selectedMakerDataChanged = false;
  }

  createStationControl(): StationsFormGroup {
    return this.fb.group({
      station: this.fb.control<Station | null>(
        null,
        this.stationConnectedValidator1,
      ),
      stringControl: this.fb.control<string>(
        '',
        this.stationConnectedValidator2,
      ),
    });
  }

  addStationControl(): void {
    this.stations.push(this.createStationControl());
  }

  filterItems(): void {
    const tempArray: Station[] = [];
    const { controls } = this.stations;
    const names = controls.map((control) => control.value.station?.id);
    const valuesArray = Array.from(this.stationNameMap.values())
      .slice()
      .sort((a, b) => (a.city < b.city ? -1 : 1));

    let index = 0;

    const updateItems = (): void => {
      if (!this.selectedMarker) return;
      const batchSize = MAP_OPTIONS.taigaUIListBatchSizeMax;
      const endIndex = Math.min(index + batchSize, valuesArray.length);

      for (; index < endIndex; index++) {
        const value = valuesArray[index];
        if (
          !names.includes(value.id) &&
          value.city !== this.selectedMarker.name
        ) {
          tempArray.push(value);
        }
      }

      this.itemsSubject.next(tempArray.slice());

      if (index < valuesArray.length) {
        setTimeout(updateItems, MAP_OPTIONS.taigaUIListLoadDelay);
      } else {
        this.validItems = tempArray;
      }
    };

    updateItems();
  }

  isNameStationValid(name: string): boolean {
    return Array.from(this.stationNameMap.keys()).includes(name);
  }

  uniqName(name: string): string {
    let uniqueName = name;
    let counter = 1;
    const existNames = Array.from(this.stationNameMap.keys());
    while (existNames.includes(uniqueName)) {
      uniqueName = `${name}#${counter}`;
      counter++;
    }

    return uniqueName;
  }

  onInputConectedStationChange(value: string | null, index: number): void {
    this.inputTempValue = value || '';
    this.inputTempValues[index] = value;
    const { controls } = this.form.controls.connectedStations.controls[index];
    if (this.inputTempValue.length === 0) {
      controls.station.markAsUntouched();
      controls.stringControl.markAsUntouched();
      if (controls.station.errors || controls.stringControl.errors) {
        setTimeout(() => {
          controls.station.setErrors(null);
          controls.stringControl.setErrors(null);
          controls.station.updateValueAndValidity();
          controls.stringControl.updateValueAndValidity();
        });
      }
      return;
    }
    if (!this.isNameStationValid(this.inputTempValue)) {
      const error = { invalidName: 'This station does not exist' };
      controls.station.setErrors(error);
      controls.stringControl.setErrors(error);
    }

    this.stations.markAsTouched();
    this.stations.updateValueAndValidity();
  }

  onConectedStationChange(
    index: number,
    event: Station | string | null = null,
    isStringControlChange: boolean = false,
  ): void {
    const current = this.stations.controls[index];

    if (isStringControlChange) {
      if (current.controls.stringControl.value === '') {
        this.stations.removeAt(index);
      }
    } else {
      current.controls.stringControl.setValue(
        this.stringifyStations(current.controls.station.value),
      );
    }

    const { controls } = this.stations;
    const lastControl = controls.at(controls.length - 1);

    if (
      lastControl &&
      lastControl.value.station?.id &&
      this.validItems.length > 0
    ) {
      controls.push(this.createStationControl());
    }

    for (let i = controls.length - 2; i >= 0; i--) {
      const control = controls.at(i);
      if (control && !control.value.station?.id) {
        this.stations.removeAt(i);
      }
    }
    if (controls.length === 0) {
      controls.push(this.createStationControl());
    }
    this.stations.updateValueAndValidity();
    this.updateConnectedLines(event);
  }

  onDataControlChange(
    controlName: string,
    value: string | number | null,
  ): void {
    if (!value || value === '' || value === 0) {
      const control = this.form.get(controlName);
      control?.markAsUntouched();
    }
  }

  onDataControlEnterBlur(controlName: string, event: Event, index = 0): void {
    if (!this.selectedMarker) {
      this.toggleSelectedMarker(this.newStationMarker);
      this.newStationMarker.addTo(this.map);
    }
    if (this.selectedMarker) {
      const { value } = event.target as HTMLInputElement;
      const latLng = this.selectedMarker.getLatLng();
      switch (controlName) {
        case 'city':
          {
            const oldName = this.selectedMarker.name;
            const newName = String(value);
            if (newName !== '' && newName !== oldName) {
              if (this.selectedMarker === this.newStationMarker) {
                this.selectedMarker?.getTooltip()?.setContent(newName);
                this.selectedMarker.name = newName;
              }
              this.selectedMakerDataChanged = true;
            }
            focusElement(this.form.controls.latitude);
          }
          break;
        case 'latitude':
          if (!this.form.controls.latitude.errors) {
            const val = Number(value);
            if (!Number.isNaN(val)) {
              if (this.selectedMarker.getLatLng().lat !== val) {
                latLng.lat = val;
                this.selectedMarker.setLatLng(latLng);
              }
            }
          }
          focusElement(this.form.controls.longitude);
          break;
        case 'longitude':
          if (!this.form.controls.latitude.errors) {
            const val = Number(value);
            if (!Number.isNaN(val)) {
              if (this.selectedMarker.getLatLng().lng !== val) {
                latLng.lng = val;
                this.selectedMarker.setLatLng(latLng);
              }
            }
          }
          focusElement('.combo-box');
          break;
        case 'connected':
          focusElement('.combo-box', index + 1);
          if (!value) {
            this.stations.controls[
              index
            ].controls.station.updateValueAndValidity();
            this.stations.controls[
              index
            ].controls.stringControl.updateValueAndValidity();
          }
          break;
        default:
      }
      event.preventDefault();
    }
  }

  onMapReady(map: L.Map): void {
    this.map = map;
    this.newStationMarker = this.createNewMarker();
    this.map.on('click', (event) => {
      this.onMapClick(event);
      if (this.toggleSelectedMarker(this.newStationMarker))
        this.updateAllControls(this.newStationMarker);
    });

    if (this.stationsLoaded) {
      this.addMarkers();
    } else {
      const interval = 300;
      const timeout = MAP_OPTIONS.loadTimeout;
      const startTime = Date.now();

      const checkStationsLoaded = setInterval(() => {
        if (this.stationsLoaded) {
          clearInterval(checkStationsLoaded);
          this.addMarkers();
        } else if (Date.now() - startTime >= timeout) {
          clearInterval(checkStationsLoaded);
          console.error('Error: Station loading timeout exceeded.');
        }
      }, interval);
    }
  }

  updateDataControls(city: string, lat: number, lng: number): void {
    this.form.controls.city.setValue(city);
    this.updateCoordsControls(lat, lng);
    this.selectedMakerDataChanged = true;
  }

  updateCoordsControls(lat: number, lng: number): void {
    // this.form.controls.latitude.setValue(lat);
    // this.form.controls.longitude.setValue(lng);
    this.selectedMakerDataChanged = true;
    this.form.patchValue({
      latitude: lat,
      longitude: lng,
    });
  }

  onMapClick(e: Leaflet.LeafletMouseEvent): void {
    const { lat, lng } = e.latlng;
    if (!this.map.hasLayer(this.newStationMarker)) {
      this.newStationMarker.addTo(this.map);
      this.newStationMarker.setZIndexOffset(1000);
      setTimeout(() => {
        this.form.controls.latitude.markAsTouched();
        this.form.controls.longitude.markAsTouched();
      });
    }
    this.newStationMarker.setLatLng(e.latlng);
    this.updateDataControls(this.newStationMarker.name, lat, lng);
    this.form.controls.city.markAsUntouched();
    this.getCityName(lat, lng, this.map.getZoom());
  }

  addMarkers(): void {
    this.validItems = Array.from(this.stationNameMap.values());
    this.itemsSubject.next(this.validItems);
    setTimeout(() => {
      this.stationMarkersMap.forEach((marker) => {
        setTimeout(() => {
          marker.addTo(this.map);
          marker.linesOut.forEach((line) => line.addTo(this.map));
        });
      });
    });
  }

  toggleTooltips(): void {
    const status = this.showTooltip.value;
    this.stationMarkersMap.forEach((marker) => {
      setTimeout(() => {
        const tooltip = marker.getTooltip();
        if (tooltip) {
          marker.remove();
          marker.unbindTooltip();
          if (status) {
            tooltip.options.permanent = true;
          } else {
            tooltip.options.permanent = false;
          }
          marker.bindTooltip(tooltip);
          marker.addTo(this.map);
          if (marker === this.selectedMarker) this.setActiveClassToMarker(true);
        }
      });
    });
  }

  toggleConnectedLines(checkToggle = true): void {
    const status = this.showConnectedLines.value;
    this.stationMarkersMap.forEach((marker) => {
      setTimeout(() => {
        marker.linesOut.forEach((line) => {
          if (status) {
            line.addTo(this.map);
          } else {
            line.remove();
          }
        });
      });
    });
    if (!checkToggle) return;
    setTimeout(() => {
      if (!status && !this.showExistingStations.value) {
        this.toggleExistingStations(false);
        this.showExistingStations.setValue(true);
      }
    });
  }

  toggleExistingStations(checkToggle = true): void {
    const status = this.showExistingStations.value;
    this.stationMarkersMap.forEach((marker) => {
      const showTooltip = this.showTooltip.value;
      setTimeout(() => {
        if (status) {
          marker.addTo(this.map);
          if (!showTooltip) marker.closeTooltip();
        } else {
          marker.remove();
        }
      });
    });
    if (!checkToggle) return;
    setTimeout(() => {
      if (!status && !this.showConnectedLines.value) {
        this.toggleConnectedLines(false);
        this.showConnectedLines.setValue(true);
      }
    });
  }

  createNewMarker(options: MarkerIdOPtions = {}): MarkerId {
    const {
      title = MAP_OPTIONS.newStationName,
      lat = MAP_OPTIONS.centerDefault.lat,
      lng = MAP_OPTIONS.centerDefault.lng,
      className = MAP_OPTIONS.class.newMarker,
      id = -1,
      connectedTo = [],
      markerIconSize = MAP_OPTIONS.markerIconSize.primary,
      markerIconAnchor = MAP_OPTIONS.markerIconAnchor.primary,
    } = options;
    const icon = new Leaflet.DivIcon({
      html: MAP_OPTIONS.markerHtml,
      className,
      iconSize: markerIconSize as Leaflet.PointExpression,
      iconAnchor: markerIconAnchor as Leaflet.PointExpression,
    });

    const marker = new MarkerId(
      new Leaflet.LatLng(lat, lng),
      {
        icon,
        title,
        draggable: true,
      },
      id,
      title,
    ).bindTooltip(title, {
      permanent: id === -1 || !!this.showTooltip.value,
      direction: 'top',
      offset: Leaflet.point(1, -15),
    });

    const updateLocal = (): void => {
      const latLng = marker.getLatLng();
      this.updateCoordsControls(latLng.lat, latLng.lng);
      this.transformLines(marker);
    };

    marker.on('dragend', updateLocal);

    marker.on('move', updateLocal);

    marker.on('dragstart', () => {
      if (this.toggleSelectedMarker(marker)) this.updateAllControls(marker);
    });

    marker.on('click', () => {
      if (this.toggleSelectedMarker(marker)) this.updateAllControls(marker);
      this.selectedMakerDataChanged = false;
    });

    connectedTo.forEach((connected) => {
      const stationId = connected.id;
      const station = this.stationNameMap.get(
        String(this.stationMarkersMap.get(stationId)?.name),
      );
      if (station) {
        const polyline = new PolylineId(
          [
            [lat, lng],
            [station.latitude, station.longitude],
          ],
          {
            color: MAP_OPTIONS.colors.secondary,
            weight: MAP_OPTIONS.lineWeight.thin,
            className: MAP_OPTIONS.class.lineExist,
          },
          stationId,
        );
        marker.linesOut.push(polyline);
      }
    });

    return marker;
  }

  haveInRoute(station: Station, stationIdTest: number): boolean {
    const { routers, id } = station;
    for (let i = 0; i < routers.length; i++) {
      const path = this.routerMap.get(routers[i]);
      if (path) {
        for (let j = 0; j < path.length - 1; j++) {
          if (
            (path[j] === id && path[j + 1] === stationIdTest) ||
            (path[j] === stationIdTest && path[j + 1] === id)
          ) {
            return true;
          }
        }
      }
    }
    return false;
  }

  toggleSelectedMarker(marker: MarkerId): boolean {
    if (this.selectedMarker === marker) return false;
    const oldMarker = this.selectedMarker;
    if (oldMarker && oldMarker !== this.newStationMarker) {
      const tempLines: PolylineId[] = [];
      if (oldMarker.linesMap) {
        oldMarker.linesMap.forEach((line) => {
          if (line.isTemp) {
            line.remove();
            tempLines.push(line);
          } else if (line.dirty) {
            this.setDirtyPolyLine(line, false);
          }
        });
      }
      tempLines.forEach((line) => arrayDeleteItem(oldMarker.linesOut, line));
      const station = this.stationIdMap.get(oldMarker.id);
      if (station) {
        oldMarker.setLatLng([station.latitude, station.longitude]);
        if (this.showTooltip.value) oldMarker.openTooltip(); // fix unknown bug
      }
    }
    this.setActiveClassToMarker(false, oldMarker);

    if (marker.linesMap) {
      marker.linesMap.clear();
    } else {
      marker.linesMap = new Map();
    }
    marker.linesOut.forEach((line) => {
      const stationTo = this.stationIdMap.get(line.id);
      if (stationTo) marker.linesMap?.set(stationTo.id, line);
    });

    const markerStation = this.stationIdMap.get(marker.id);
    if (markerStation) {
      markerStation.connectedTo.forEach((con) => {
        const stationTo = this.stationIdMap.get(con.id);
        if (stationTo) {
          const markerTo = this.stationMarkersMap.get(stationTo.id);
          if (markerTo) {
            const lineTo = markerTo.linesOut.find(
              (lin) => lin.id === marker.id,
            );
            if (lineTo) marker.linesMap?.set(stationTo.id, lineTo);
          }
        }
      });
    }
    this.selectedMarker = marker;
    if (this.selectedMarker === this.newStationMarker)
      setTimeout(() => {
        this.selectedMakerDataChanged = true;
      }, 100);
    this.setActiveClassToMarker(true);
    return true;
  }

  setActiveClassToMarker(status: boolean, marker = this.selectedMarker): void {
    const markerElement = marker?.getElement();
    if (markerElement) {
      if (status) {
        markerElement.classList.add(MAP_OPTIONS.class.activeMarker);
      } else {
        markerElement.classList.remove(MAP_OPTIONS.class.activeMarker);
      }
    }
  }

  updateAllControls(marker: MarkerId): void {
    const updatedLatLng = marker.getLatLng();
    this.updateDataControls(marker.name, updatedLatLng.lat, updatedLatLng.lng);

    let index = 0;
    const addStations = (
      connectedStations: ConnectedStation[],
      cancel: { status: boolean },
    ): void => {
      if (cancel.status) {
        this.updateControlsActive = false;
        return;
      }
      if (index < connectedStations.length) {
        this.updateControlsActive = true;
        const connected = connectedStations[index];
        const name = this.stationMarkersMap.get(connected.id)?.name;
        if (name) {
          const station = this.stationNameMap.get(name);
          if (station) {
            if (!this.stations.controls[index]) {
              this.addStationControl();
            }
            setTimeout(() => {
              if (cancel.status) {
                this.updateControlsActive = false;
                return;
              }
              this.stations.controls[index]?.controls.station.setValue(station);
              const stationUsed = this.haveInRoute(station, marker.id);
              if (stationUsed) {
                this.stations.controls[index]?.disable();
              } else {
                this.stations.controls[index]?.enable();
              }
              index++;
              addStations(connectedStations, cancel);
            }, 100);
          }
        }
      } else {
        this.updateControlsActive = false;
        this.updateControlsDone = true;
        this.filterItems();
      }
    };

    let connectedTo: ConnectedStation[];
    if (marker === this.newStationMarker) {
      connectedTo = marker.linesOut.map((line) => {
        return { id: line.id };
      });
    } else {
      connectedTo = this.stationNameMap.get(marker.name)?.connectedTo || [];
    }

    const updateStart = (): void => {
      this.updateControlsDone = false;
      this.cancelCtrlOperation.length = 0;
      const cancel = { status: false };
      this.cancelCtrlOperation.push(cancel);
      this.resetStations();
      addStations(connectedTo, cancel);
    };

    if (this.waitNullCtrlIntervalId) clearInterval(this.waitNullCtrlIntervalId);
    if (!this.updateControlsActive) {
      updateStart();
    } else {
      this.cancelCtrlOperation.forEach((cancel) => {
        cancel.status = true;
      });
      this.waitNullCtrlIntervalId = setInterval(() => {
        if (!this.updateControlsActive) {
          clearInterval(this.waitNullCtrlIntervalId);
          updateStart();
        }
      }, 200);
    }
  }

  updateMarkersData(): void {
    this.stationNameMap.forEach((station) => {
      const marker = this.createNewMarker({
        title: station.city,
        lat: station.latitude,
        lng: station.longitude,
        className: MAP_OPTIONS.class.existMarker,
        id: station.id,
        connectedTo: station.connectedTo,
        markerIconSize: MAP_OPTIONS.markerIconSize.secondary,
        markerIconAnchor: MAP_OPTIONS.markerIconAnchor.secondary,
      });
      this.stationMarkersMap.set(marker.id, marker);
    });
    this.stationNameMap.forEach((station) => {
      const outMarker = this.stationMarkersMap.get(station.id);
      if (outMarker) {
        station.connectedTo.forEach((connected) => {
          const toMarker = this.stationMarkersMap.get(connected.id);
          if (toMarker) {
            const outLine = outMarker.linesOut.find(
              (item) => item.id === connected.id,
            );
            if (outLine) toMarker.linesTo.push(outLine);
          }
        });
      }
    });
  }

  getCityName(lat: number, lon: number, zoom: number): void {
    this.fetchClient
      .fetch<NominatimResponse>('https://nominatim.openstreetmap.org/reverse', {
        params: {
          format: 'json',
          lat,
          lon,
          zoom,
          addressdetails: 1,
          'accept-language': 'en',
        },
      })
      .then((result) => {
        if (result.data) {
          const { address } = result.data;
          let stationName = result.data.name || MAP_OPTIONS.newStationName;
          if (address) {
            const city = address.city || address.town || address.village;
            if (city) stationName = city;
          }
          if (stationName) {
            stationName = this.uniqName(stationName);
            this.form.controls.city.setValue(stationName);
            this.newStationMarker.getTooltip()?.setContent(stationName);
          }
        }
      });
  }

  formValidSync(): boolean {
    const { controls } = this.form;
    const { connectedStations } = controls;
    for (let i = connectedStations.length - 1; i >= 0; i--) {
      const control = connectedStations.at(i);
      const subControl = control.controls;
      if (subControl.station.errors || subControl.stringControl.errors) {
        return false;
      }
    }
    const formKeys = Object.keys(controls);
    for (let i = formKeys.length - 1; i >= 0; i--) {
      if (this.form.get(formKeys[i])?.errors) return false;
    }
    return true;
  }

  formValidateAll(): void {
    const { controls } = this.form;
    const { connectedStations } = controls;
    for (let i = connectedStations.length - 1; i >= 0; i--) {
      const control = connectedStations.at(i);
      const subControl = control.controls;
      subControl.station.markAsTouched();
      subControl.stringControl.markAsTouched();
      subControl.station.updateValueAndValidity();
      subControl.stringControl.updateValueAndValidity();
    }
    const formKeys = Object.keys(controls);
    for (let i = formKeys.length - 1; i >= 0; i--) {
      const control = this.form.get(formKeys[i]);
      if (control) {
        control.markAllAsTouched();
        control.updateValueAndValidity();
      }
    }
  }

  clearUnusedPolilines(poliline: PolylineId): void {
    this.stationMarkersMap.forEach((mrk) => {
      if (mrk.linesOut.includes(poliline))
        arrayDeleteItem(mrk.linesOut, poliline);
      if (mrk.linesTo.includes(poliline))
        arrayDeleteItem(mrk.linesTo, poliline);
    });
  }

  updateConnectedLines(event: Station | string | null): void {
    if (!this.updateControlsDone) return;
    const { selectedMarker } = this;
    if (!selectedMarker || !selectedMarker.linesMap) return;

    const ids = this.stations.controls
      .map((control) => control.controls.station.value?.id)
      .filter((val) => val !== undefined) as number[];
    selectedMarker.linesMap.forEach((poliline) => {
      if (!ids.includes(poliline.id)) {
        if (selectedMarker.linesMap) {
          Array.from(selectedMarker.linesMap.keys()).forEach((id) => {
            if (!ids.find((idx) => idx === id)) {
              const delPoliline = selectedMarker.linesMap?.get(id);
              if (delPoliline?.isTemp) {
                delPoliline.remove();
                selectedMarker.linesMap?.delete(id);
                this.clearUnusedPolilines(delPoliline);
              } else if (delPoliline) {
                this.setDirtyPolyLine(delPoliline, true);
              }
            }
          });
        }
      }
    });
    const defaultStation = this.stationIdMap.get(selectedMarker.id);
    if (defaultStation) {
      const defaultIds = defaultStation.connectedTo.map((con) => con.id);
      this.selectedMakerDataChanged = !arraysIDEqual(ids, defaultIds);
    }

    if (event === null) return;
    const eventStation =
      typeof event === 'string' ? this.stationNameMap.get(event) : event;
    if (!eventStation) return; // never
    const changePoliline = selectedMarker.linesMap.get(eventStation.id);
    if (!changePoliline) {
      const newPolyline = new PolylineId(
        [
          selectedMarker.getLatLng(),
          [eventStation.latitude, eventStation.longitude],
        ],
        {
          color: MAP_OPTIONS.colors.primary,
          weight: MAP_OPTIONS.lineWeight.thick,
          className: MAP_OPTIONS.class.lineNew,
        },
        eventStation.id,
        true, // is temp polyline
      );
      newPolyline.addTo(this.map);
      selectedMarker.linesMap.set(eventStation.id, newPolyline);
      selectedMarker.linesOut.push(newPolyline);
    } else if (!changePoliline.isTemp) {
      this.setDirtyPolyLine(changePoliline, false);
    }
  }

  createNewStantion(): void {
    this.formValidateAll();
    if (!this.selectedMarker || !this.formValidSync()) {
      this.selectedMakerDataChanged = false;
      return;
    }
    const updMarker = this.selectedMarker;
    const formValues = this.form.getRawValue();
    const relations =
      formValues.connectedStations
        ?.map((fg) => {
          return fg.station?.id || fg.stringControl
            ? this.stationNameMap.get(String(fg.stringControl))?.id
            : null;
        })
        .filter((id) => typeof id === 'number') || [];
    const newStation: Station = {
      id: updMarker.id,
      city: String(formValues.city),
      latitude: Number(formValues.latitude),
      longitude: Number(formValues.longitude),
      connectedTo: relations.map((id) => {
        return { id, distance: -1 } as ConnectedStation;
      }),
      routers: [],
    };

    const updateLines = (
      marker: MarkerId,
      updStation?: Station | undefined,
    ): void => {
      updMarker.linesMap?.forEach((line) => {
        if (line.dirty) {
          if (updStation) this.clearUnusedPolilines(line);
          line.remove();
        } else if (line.isTemp) {
          line.isTemp = false;
          const nElement = line.getElement();
          if (nElement) {
            nElement.classList.remove(MAP_OPTIONS.class.lineNew);
            nElement.classList.add(MAP_OPTIONS.class.lineExist);
          } else {
            // never
          }
          line.setStyle({
            dashArray: undefined,
            weight: MAP_OPTIONS.lineWeight.thin,
            color: MAP_OPTIONS.colors.secondary,
          });

          this.stationIdMap
            .get(line.id)
            ?.connectedTo.push({ id: newStation.id, distance: -1 });
          this.stationMarkersMap.get(line.id)?.linesTo.push(line);

          marker.linesOut.push(line);
          arrayDeleteItem(this.newStationMarker.linesOut, line);
        }
      });
    };

    const final = (del = true): void => {
      setTimeout(() => {
        this.setActiveClassToMarker(false, updMarker);
        if (del) updMarker.remove();
        else if (this.showTooltip.value) updMarker.openTooltip(); // fix unknown bug
        updMarker.linesMap?.clear();
        this.selectedMarker = undefined;
        this.resetStations();
        this.form.reset();
      });
    };

    // create new station:
    if (updMarker === this.newStationMarker) {
      this.fetchClient
        .fetch<{ id: number }>('/api/station', {
          method: 'POST',
          body: {
            city: newStation.city,
            latitude: newStation.latitude,
            longitude: newStation.longitude,
            relations,
          },
        })
        .then((result) => {
          if (result.data) {
            newStation.id = result.data.id;
            const newMarker = this.createNewMarker({
              title: newStation.city,
              lat: newStation.latitude,
              lng: newStation.longitude,
              className: MAP_OPTIONS.class.existMarker,
              id: newStation.id,
              connectedTo: newStation.connectedTo,
              markerIconSize: MAP_OPTIONS.markerIconSize.secondary,
              markerIconAnchor: MAP_OPTIONS.markerIconAnchor.secondary,
            });

            updateLines(newMarker);

            this.stationNameMap.set(newStation.city, newStation);
            this.stationIdMap.set(newStation.id, newStation);
            this.stationMarkersMap.set(newStation.id, newMarker);
            newMarker.addTo(this.map);
            this.searchHintService.addCustom(newStation, true);
            if (this.showTooltip.value) newMarker.openTooltip(); // fix unknown bug
            this.showNotification(
              `<strong>${newStation.city}</strong> successfully created`,
              'Create Station',
            );

            final();
          } else if (result.error) {
            this.showNotification(
              `Failed to create <strong>${newStation.city}</strong>. See details in the console`,
              'Create Station',
              true,
            );
            printError(result.error);
          }
        });
    } else {
      this.indexDBService
        .updateStation(newStation)
        .then(() => {
          const updStation = this.stationIdMap.get(newStation.id);
          let isNameChanged = false;
          let oldName = '';
          if (updStation) {
            oldName = updStation.city;
            const ids = newStation.connectedTo.map((c) => c.id);
            updStation.connectedTo.forEach((con) => {
              if (!ids.includes(con.id)) {
                const toStation = this.stationIdMap.get(con.id);
                if (toStation) {
                  const toDel = toStation.connectedTo.find(
                    (val) => val.id === updStation.id,
                  );
                  if (toDel) {
                    arrayDeleteItem(toStation.connectedTo, toDel);
                  }
                }
              }
            });
            isNameChanged = updStation.city !== newStation.city;
            updStation.city = newStation.city;
            updStation.latitude = newStation.latitude;
            updStation.longitude = newStation.longitude;
            updStation.connectedTo = newStation.connectedTo;
            this.showNotification(
              `<strong>${newStation.city}</strong> successfully updated`,
              'Update Station',
            );
          } else {
            // never
          }

          updateLines(updMarker, updStation);
          if (!isNameChanged) {
            this.searchHintService.processStation(
              updStation as ApiStation,
              true,
            );
          } else if (updStation) {
            updMarker.name = updStation.city;
            updMarker.getTooltip()?.setContent(updStation.city);
            this.searchHintService.removeCustom(oldName).then(() => {
              this.searchHintService.addCustom(updStation, true);
            });
          }

          final(false);
        })
        .catch((error) => {
          this.showNotification(
            'Unfortunately, the update failed.\n' +
              'This is additional functionality and this error should not affect the result.\n' +
              'Have a nice day.',
            'Update Station',
            true,
          );
          printError(error);
        });
    }
  }

  deleteStation(): void {
    if (!this.formValidSync() || !this.selectedMarker) return;
    const delStation = this.stationIdMap.get(this.selectedMarker.id);
    if (!delStation) return;
    for (let i = delStation.connectedTo.length - 1; i >= 0; i--) {
      const toStation = this.stationIdMap.get(delStation.connectedTo[i].id);
      if (toStation && this.haveInRoute(toStation, delStation.id)) {
        this.showNotification(
          `You cannot delete <strong>${delStation.city}</strong> station used in active routes`,
          'Delete Station',
          true,
        );
        return;
      }
    }
    this.fetchClient
      .fetch<void>(`/api/station/${delStation.id}`, {
        method: 'DELETE',
      })
      .then((result) => {
        if (result.error) {
          this.showNotification(
            `Failed to delete <strong>${delStation.city}</strong>. See details in the console`,
            'Delete Station',
            true,
          );
          printError(result.error);
        } else if (result.data === null) {
          const marker = this.stationMarkersMap.get(delStation.id);
          marker?.linesOut.forEach((line) => line.remove());
          marker?.linesTo.forEach((line) => line.remove());
          const station = this.stationIdMap.get(delStation.id);
          if (station) {
            station.connectedTo.forEach((connected) => {
              const conectedStation = this.stationIdMap.get(connected.id);
              if (conectedStation) {
                arrayDeleteItem(conectedStation.connectedTo, delStation.id);
              }
            });
          }
          this.stationIdMap.delete(delStation.id);
          this.stationNameMap.delete(delStation.city);
          this.stationMarkersMap.delete(delStation.id);
          this.resetStations();
          this.selectedMarker = undefined;
          marker?.remove();
          this.showNotification(
            `<strong>${delStation.city}</strong> deleted successfully`,
            'Delete Station',
          );
          this.searchHintService.removeCustom(delStation.city);
        }
      });
  }

  loadStantions(): void {
    this.fetchClient
      .fetch<ApiStation[]>('/api/station', { timeout: MAP_OPTIONS.loadTimeout })
      .then((result) => {
        if (result.data) {
          result.data.forEach((station) => {
            (station as Station).routers = [];
            this.stationNameMap.set(station.city, station as Station);
            this.stationIdMap.set(station.id, station as Station);
          });
          this.updateMarkersData();
          this.stationsLoaded = true;
        }
      })
      .then(() => {
        this.fetchClient.fetch<ApiRouters[]>('/api/route').then((result) => {
          if (result.data) {
            result.data.forEach((route) => {
              route.path.forEach((stationId) => {
                const station = this.stationIdMap.get(stationId);
                if (station) {
                  station.routers.push(route.id);
                }
              });
              this.routerMap.set(route.id, route.path);
            });
          }
        });
      });
  }

  showNotification(
    message: string,
    label = 'Station Manager',
    isError = false,
  ): void {
    this.alerts
      .open(message, {
        label,
        appearance: isError ? 'error' : 'success',
        autoClose: 7000,
      })
      .subscribe();
  }
}
