import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TuiAlertService } from '@taiga-ui/core';
import { of, throwError } from 'rxjs';
import { CarriagesComponent } from './carriages.component';
import { AdminService } from '../../../core/services/admin/admin.service';
import { Store } from '../../../store/store';
import { Carriage } from '../../home/search/search.models';

interface MockStore {
  carriages: jest.Mock;
  updateCarriages: jest.Mock;
}

describe('CarriagesComponent', () => {
  let component: CarriagesComponent;
  let fixture: ComponentFixture<CarriagesComponent>;
  let adminService: AdminService;
  let store: MockStore;

  const mockAdminService = {
    getCarriages: jest.fn().mockReturnValue(of([])),
    createCarriage: jest.fn().mockReturnValue(of({ code: 'new-code' })),
    updateCarriage: jest.fn().mockReturnValue(of(null)),
  };

  let carriagesState: Carriage[] = [];

  const mockStore: MockStore = {
    carriages: jest.fn(() => carriagesState),
    updateCarriages: jest.fn((carriages: Carriage[]) => {
      carriagesState = [...carriages];
    }),
  };

  const mockTuiAlertService = {
    open: jest.fn(),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CarriagesComponent],
      providers: [
        { provide: AdminService, useValue: mockAdminService },
        { provide: Store, useValue: mockStore },
        { provide: TuiAlertService, useValue: mockTuiAlertService },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CarriagesComponent);
    component = fixture.componentInstance;
    adminService = TestBed.inject(AdminService);
    store = TestBed.inject(Store) as unknown as MockStore;
    fixture.detectChanges();
  });

  it('should initialize with default values', () => {
    expect(component.carriageForm.value).toEqual({
      name: '',
      rows: 10,
      leftSeats: 2,
      rightSeats: 2,
    });
  });

  it('should call loadCarriages on init', () => {
    const loadCarriagesSpy = jest.spyOn(component, 'loadCarriages');
    component.ngOnInit();
    expect(loadCarriagesSpy).toHaveBeenCalled();
  });

  it('should open dialog and reset form', () => {
    component.showDialog();
    expect(component.open).toBe(true);
    expect(component.editing).toBe(false);
    expect(component.carriageForm.value).toEqual({
      name: '',
      rows: 10,
      leftSeats: 2,
      rightSeats: 2,
    });
  });

  it('should save new carriage', () => {
    component.carriageForm.setValue({
      name: 'New Carriage',
      rows: 15,
      leftSeats: 3,
      rightSeats: 3,
    });

    component.onSave();

    expect(store.carriages()).toEqual([
      {
        code: 'new-code',
        name: 'New Carriage',
        rows: 15,
        leftSeats: 3,
        rightSeats: 3,
      },
    ]);
  });

  it('should handle carriage update', async () => {
    component.selectedCarriageCode = 'existing-code';
    component.carriageForm.setValue({
      name: 'Updated Carriage',
      rows: 20,
      leftSeats: 4,
      rightSeats: 4,
    });

    await component.onSave();

    expect(store.carriages()).toEqual([
      {
        code: 'new-code',
        name: 'Updated Carriage',
        rows: 20,
        leftSeats: 4,
        rightSeats: 4,
      },
    ]);
  });

  it('should show notification on error', () => {
    jest.spyOn(adminService, 'createCarriage').mockReturnValue(
      throwError({
        status: 400,
        error: { reason: 'invalidUniqueKey' },
      }),
    );

    const showNotificationSpy = jest.spyOn(component, 'showNotification');
    component.onSave();
    expect(showNotificationSpy).toHaveBeenCalledWith('Carriage already exists');
  });
});
