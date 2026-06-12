import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SelectItemInvoiceComponent } from './select-item-invoice.component';

describe('SelectItemInvoiceComponent', () => {
  let component: SelectItemInvoiceComponent;
  let fixture: ComponentFixture<SelectItemInvoiceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SelectItemInvoiceComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SelectItemInvoiceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
