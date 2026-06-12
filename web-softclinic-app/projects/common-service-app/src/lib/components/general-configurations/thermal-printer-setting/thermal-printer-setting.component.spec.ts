import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ThermalPrinterSettingComponent } from './thermal-printer-setting.component';

describe('ThermalPrinterSettingComponent', () => {
  let component: ThermalPrinterSettingComponent;
  let fixture: ComponentFixture<ThermalPrinterSettingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ThermalPrinterSettingComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ThermalPrinterSettingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
