import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PoRequisitionPrintComponent } from './po-requisition-print.component';

describe('PoRequisitionPrintComponent', () => {
  let component: PoRequisitionPrintComponent;
  let fixture: ComponentFixture<PoRequisitionPrintComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PoRequisitionPrintComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PoRequisitionPrintComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
