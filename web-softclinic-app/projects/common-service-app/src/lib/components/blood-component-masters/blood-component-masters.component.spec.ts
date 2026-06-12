import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { BloodComponentMastersComponent } from './blood-component-masters.component';

describe('BloodComponentMastersComponent', () => {
  let component: BloodComponentMastersComponent;
  let fixture: ComponentFixture<BloodComponentMastersComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ BloodComponentMastersComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BloodComponentMastersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
