import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VitalDetailDataComponent } from './vital-detail-data.component';

describe('VitalDetailDataComponent', () => {
  let component: VitalGraphDetailsComponent;
  let fixture: ComponentFixture<VitalDetailDataComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [VitalDetailDataComponent]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(VitalDetailDataComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
