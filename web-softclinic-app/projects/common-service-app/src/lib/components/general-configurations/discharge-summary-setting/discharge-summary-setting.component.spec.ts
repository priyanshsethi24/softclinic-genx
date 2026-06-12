import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DischargeSummarySettingComponent } from './discharge-summary-setting.component';

describe('DischargeSummarySettingComponent', () => {
  let component: DischargeSummarySettingComponent;
  let fixture: ComponentFixture<DischargeSummarySettingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DischargeSummarySettingComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DischargeSummarySettingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
