import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PoRequisitionGeneralComponent } from './po-requisition-general.component';

describe('PoRequisitionGeneralComponent', () => {
  let component: PoRequisitionGeneralComponent;
  let fixture: ComponentFixture<PoRequisitionGeneralComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PoRequisitionGeneralComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PoRequisitionGeneralComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
