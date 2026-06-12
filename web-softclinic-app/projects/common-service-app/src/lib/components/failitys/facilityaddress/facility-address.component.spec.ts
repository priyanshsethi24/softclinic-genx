import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FacilityAddressComponent } from './facility-address.component';

describe('FacilityAddressComponent', () => {
  let component: FacilityAddressComponent;
  let fixture: ComponentFixture<FacilityAddressComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FacilityAddressComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FacilityAddressComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
