import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PharmacyIPOPCountDetailsComponent } from './pharmacy-ipopcount-details.component';

describe('PharmacyIPOPCountDetailsComponent', () => {
  let component: PharmacyIPOPCountDetailsComponent;
  let fixture: ComponentFixture<PharmacyIPOPCountDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PharmacyIPOPCountDetailsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PharmacyIPOPCountDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
