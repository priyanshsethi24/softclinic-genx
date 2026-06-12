import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PharmacyReturnSearchInvoiceComponent } from './pharmacy-return-search-invoice.component';

describe('PharmacyReturnSearchInvoiceComponent', () => {
  let component: PharmacyReturnSearchInvoiceComponent;
  let fixture: ComponentFixture<PharmacyReturnSearchInvoiceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PharmacyReturnSearchInvoiceComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PharmacyReturnSearchInvoiceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
