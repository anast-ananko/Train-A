import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TuiIcon } from '@taiga-ui/core';
import { RouterLink } from '@angular/router';
import { ComponentRef } from '@angular/core';
import { RouterTestingModule } from '@angular/router/testing';
import { RouteCardComponent } from './route-card.component';

describe('RouteCardComponent', () => {
  let component: RouteCardComponent;
  let componentRef: ComponentRef<RouteCardComponent>;
  let fixture: ComponentFixture<RouteCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RouteCardComponent, TuiIcon, RouterLink, RouterTestingModule],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RouteCardComponent);
    componentRef = fixture.componentRef;
    component = fixture.componentInstance;

    componentRef.setInput('id', 1);
    componentRef.setInput('path', ['Path 1', 'Path 2']);
    componentRef.setInput('carriages', ['Carriage 1', 'Carriage 2']);
    fixture.detectChanges();
  });

  it('should correctly set inputs', () => {
    expect(component.id()).toEqual(1);
    expect(component.path()).toEqual(['Path 1', 'Path 2']);
    expect(component.carriages()).toEqual(['Carriage 1', 'Carriage 2']);
  });
});
