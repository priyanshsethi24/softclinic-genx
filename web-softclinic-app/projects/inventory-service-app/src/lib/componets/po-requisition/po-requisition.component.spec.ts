import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PoRequisitionComponent } from './po-requisition.component';

describe('PoRequisitionComponent', () => {
  let component: PoRequisitionComponent;
  let fixture: ComponentFixture<PoRequisitionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PoRequisitionComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PoRequisitionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
