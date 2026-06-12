import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PharmacyReturnDetailsComponent } from './pharmacy-return-details.component';

describe('PharmacyReturnDetailsComponent', () => {
  let component: PharmacyReturnDetailsComponent;
  let fixture: ComponentFixture<PharmacyReturnDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PharmacyReturnDetailsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PharmacyReturnDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
