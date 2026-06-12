import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemLedgerReportComponent } from './item-ledger-report.component';

describe('ItemLedgerReportComponent', () => {
  let component: ItemLedgerReportComponent;
  let fixture: ComponentFixture<ItemLedgerReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ItemLedgerReportComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemLedgerReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
