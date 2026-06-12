import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ZipcodePincodeConfigurationComponent } from './zipcode-pincode-configuration.component';

describe('ZipcodePincodeConfigurationComponent', () => {
  let component: ZipcodePincodeConfigurationComponent;
  let fixture: ComponentFixture<ZipcodePincodeConfigurationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ZipcodePincodeConfigurationComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ZipcodePincodeConfigurationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
