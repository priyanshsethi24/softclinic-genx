import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { VendorregistrationinfoComponent } from './vendorregistrationinfo.component';

describe('VendorregistrationinfoComponent', () => {
  let component: VendorregistrationinfoComponent;
  let fixture: ComponentFixture<VendorregistrationinfoComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ VendorregistrationinfoComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(VendorregistrationinfoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
