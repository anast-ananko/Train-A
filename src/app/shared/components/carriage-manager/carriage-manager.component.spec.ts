import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CarriageCreateComponent } from './carriage-manager.component';

describe('CarriageCreateComponent', () => {
  let component: CarriageCreateComponent;
  let fixture: ComponentFixture<CarriageCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CarriageCreateComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CarriageCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
