import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { VitalMastersComponent } from './vital-masters.component';

describe('VitalMastersComponent', () => {
  let component: VitalMastersComponent;
  let fixture: ComponentFixture<VitalMastersComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ VitalMastersComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(VitalMastersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
