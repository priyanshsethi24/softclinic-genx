import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MachineSettingDetailComponent } from './machine-setting-detail.component';

describe('MachineSettingDetailComponent', () => {
  let component: MachineSettingDetailComponent;
  let fixture: ComponentFixture<MachineSettingDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MachineSettingDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MachineSettingDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
