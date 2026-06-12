import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RequisitionSettingComponent } from './requisition-setting.component';

describe('RequisitionSettingComponent', () => {
  let component: RequisitionSettingComponent;
  let fixture: ComponentFixture<RequisitionSettingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RequisitionSettingComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RequisitionSettingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
