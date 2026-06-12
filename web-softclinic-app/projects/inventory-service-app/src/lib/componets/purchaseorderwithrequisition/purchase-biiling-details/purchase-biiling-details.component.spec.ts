import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PurchaseBiilingDetailsComponent } from './purchase-biiling-details.component';

describe('PurchaseBiilingDetailsComponent', () => {
  let component: PurchaseBiilingDetailsComponent;
  let fixture: ComponentFixture<PurchaseBiilingDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PurchaseBiilingDetailsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PurchaseBiilingDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
