import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProcurementTaxListComponent } from './procurement-tax-list.component';

describe('ProcurementTaxListComponent', () => {
  let component: ProcurementTaxListComponent;
  let fixture: ComponentFixture<ProcurementTaxListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ProcurementTaxListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ProcurementTaxListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
