import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IpdPrintSettingComponent } from './ipd-print-setting.component';

describe('IpdPrintSettingComponent', () => {
  let component: IpdPrintSettingComponent;
  let fixture: ComponentFixture<IpdPrintSettingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ IpdPrintSettingComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(IpdPrintSettingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
