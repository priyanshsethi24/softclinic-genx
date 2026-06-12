import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PoRequisitionItemListComponent } from './po-requisition-item-list.component';

describe('PoRequisitionItemListComponent', () => {
  let component: PoRequisitionItemListComponent;
  let fixture: ComponentFixture<PoRequisitionItemListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PoRequisitionItemListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PoRequisitionItemListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
