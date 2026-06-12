import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PharmacyIPOPAmountDetailsComponent } from './pharmacy-ipopamount-details.component';

describe('PharmacyIPOPAmountDetailsComponent', () => {
  let component: PharmacyIPOPAmountDetailsComponent;
  let fixture: ComponentFixture<PharmacyIPOPAmountDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PharmacyIPOPAmountDetailsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PharmacyIPOPAmountDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
