import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddmissionChargeModalComponent } from './addmission-charge-modal.component';

describe('AddmissionChargeModalComponent', () => {
  let component: AddmissionChargeModalComponent;
  let fixture: ComponentFixture<AddmissionChargeModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AddmissionChargeModalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AddmissionChargeModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
