import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TransferListReportComponent } from './transfer-list-report.component';

describe('TransferListReportComponent', () => {
  let component: TransferListReportComponent;
  let fixture: ComponentFixture<TransferListReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TransferListReportComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TransferListReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
