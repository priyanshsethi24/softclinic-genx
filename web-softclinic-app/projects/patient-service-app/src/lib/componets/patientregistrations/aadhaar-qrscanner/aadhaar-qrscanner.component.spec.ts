import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AadhaarQRScannerComponent } from './aadhaar-qrscanner.component';

describe('AadhaarQRScannerComponent', () => {
  let component: AadhaarQRScannerComponent;
  let fixture: ComponentFixture<AadhaarQRScannerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AadhaarQRScannerComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AadhaarQRScannerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
