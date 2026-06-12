import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LabelPrintSettingComponent } from './label-print-setting.component';

describe('LabelPrintSettingComponent', () => {
  let component: LabelPrintSettingComponent;
  let fixture: ComponentFixture<LabelPrintSettingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LabelPrintSettingComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LabelPrintSettingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
