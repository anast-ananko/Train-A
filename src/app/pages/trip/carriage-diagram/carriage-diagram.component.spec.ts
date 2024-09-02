import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CarriageDiagramComponent } from './carriage-diagram.component';

describe('CarriageDiagramComponent', () => {
  let component: CarriageDiagramComponent;
  let fixture: ComponentFixture<CarriageDiagramComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CarriageDiagramComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CarriageDiagramComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
