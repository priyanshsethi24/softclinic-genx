import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DiscountMasterDetailsComponent } from './discount-master-details.component';

describe('DiscountMasterDetailsComponent', () => {
  let component: DiscountMasterDetailsComponent;
  let fixture: ComponentFixture<DiscountMasterDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DiscountMasterDetailsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DiscountMasterDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
