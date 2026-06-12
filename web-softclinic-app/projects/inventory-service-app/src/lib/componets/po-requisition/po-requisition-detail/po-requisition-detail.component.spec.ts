import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PoRequisitionDetailComponent } from './po-requisition-detail.component';

describe('PoRequisitionDetailComponent', () => {
  let component: PoRequisitionDetailComponent;
  let fixture: ComponentFixture<PoRequisitionDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PoRequisitionDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PoRequisitionDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
