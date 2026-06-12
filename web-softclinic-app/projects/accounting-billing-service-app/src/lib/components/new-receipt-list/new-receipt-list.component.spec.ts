import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NewReceiptListComponent } from './new-receipt-list.component';

describe('NewReceiptListComponent', () => {
  let component: NewReceiptListComponent;
  let fixture: ComponentFixture<NewReceiptListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ NewReceiptListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(NewReceiptListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
