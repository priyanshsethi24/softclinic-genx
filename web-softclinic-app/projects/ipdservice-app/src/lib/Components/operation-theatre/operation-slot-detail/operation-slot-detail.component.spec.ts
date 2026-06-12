import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OperationSlotDetailComponent } from './operation-slot-detail.component';

describe('OperationSlotDetailComponent', () => {
  let component: OperationSlotDetailComponent;
  let fixture: ComponentFixture<OperationSlotDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ OperationSlotDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(OperationSlotDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
