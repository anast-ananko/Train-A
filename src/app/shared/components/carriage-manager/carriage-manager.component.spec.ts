import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TuiIcon } from '@taiga-ui/core/components/icon';
import { CommonModule } from '@angular/common';
import { ComponentRef } from '@angular/core';
import { CarriageManagerComponent } from './carriage-manager.component';

describe('CarriageManagerComponent', () => {
  let component: CarriageManagerComponent;
  let componentRef: ComponentRef<CarriageManagerComponent>;
  let fixture: ComponentFixture<CarriageManagerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CarriageManagerComponent, CommonModule, TuiIcon],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CarriageManagerComponent);
    componentRef = fixture.componentRef;
    component = fixture.componentInstance;

    componentRef.setInput('name', 'Test Carriage');
    componentRef.setInput('rows', 3);
    componentRef.setInput('leftSeats', 5);
    componentRef.setInput('rightSeats', 4);
    componentRef.setInput('infoBlock', true);
    fixture.detectChanges();
  });

  it('should calculate rowArray correctly', () => {
    expect(component.rowArray).toEqual([0, 1, 2]);
  });

  it('should calculate leftSeatsArray correctly', () => {
    expect(component.leftSeatsArray).toEqual([0, 1, 2, 3, 4]);
  });

  it('should calculate rightSeatsArray correctly', () => {
    expect(component.rightSeatsArray).toEqual([0, 1, 2, 3]);
  });
});
