import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProcurementTaxDetailComponent } from './procurement-tax-detail.component';

describe('ProcurementTaxDetailComponent', () => {
  let component: ProcurementTaxDetailComponent;
  let fixture: ComponentFixture<ProcurementTaxDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ProcurementTaxDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ProcurementTaxDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
