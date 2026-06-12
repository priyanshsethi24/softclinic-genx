import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StockMinMaxReportComponent } from './stock-min-max-report.component';

describe('StockMinMaxReportComponent', () => {
  let component: StockMinMaxReportComponent;
  let fixture: ComponentFixture<StockMinMaxReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [StockMinMaxReportComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(StockMinMaxReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it("should create", () => {
    expect(component).toBeTruthy();
  });
});
