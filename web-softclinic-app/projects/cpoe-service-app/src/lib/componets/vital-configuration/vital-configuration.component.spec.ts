import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VitalConfigurationComponent } from './vital-configuration.component';

describe('VitalConfigurationComponent', () => {
  let component: VitalConfigurationComponent;
  let fixture: ComponentFixture<VitalConfigurationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ VitalConfigurationComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(VitalConfigurationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
