import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RequisitionSampleCollectionComponent } from './requisition-sample-collection.component';

describe('RequisitionSampleCollectionComponent', () => {
  let component: RequisitionSampleCollectionComponent;
  let fixture: ComponentFixture<RequisitionSampleCollectionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RequisitionSampleCollectionComponent]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RequisitionSampleCollectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
