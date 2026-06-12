import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VitalConfigurationDetailsComponent } from './vital-configuration-details.component';

describe('VitalConfigurationDetailsComponent', () => {
  let component: VitalConfigurationDetailsComponent;
  let fixture: ComponentFixture<VitalConfigurationDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ VitalConfigurationDetailsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(VitalConfigurationDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
