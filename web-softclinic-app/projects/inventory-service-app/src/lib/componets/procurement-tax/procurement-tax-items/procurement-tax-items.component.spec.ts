import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProcurementTaxItemsComponent } from './procurement-tax-items.component';

describe('ProcurementTaxItemsComponent', () => {
  let component: ProcurementTaxItemsComponent;
  let fixture: ComponentFixture<ProcurementTaxItemsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ProcurementTaxItemsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ProcurementTaxItemsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
