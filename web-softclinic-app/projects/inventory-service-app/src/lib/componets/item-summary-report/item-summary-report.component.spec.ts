import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemSummaryReportComponent } from './item-summary-report.component';

describe('ItemSummaryReportComponent', () => {
  let component: ItemSummaryReportComponent;
  let fixture: ComponentFixture<ItemSummaryReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ItemSummaryReportComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemSummaryReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
