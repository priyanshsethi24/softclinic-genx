import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StockintransferReportComponent } from './stockintransfer-report.component';

describe('StockintransferReportComponent', () => {
  let component: StockintransferReportComponent;
  let fixture: ComponentFixture<StockintransferReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ StockintransferReportComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(StockintransferReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
