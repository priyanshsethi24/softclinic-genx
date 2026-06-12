import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LaboratoryApplicationConfigurationDetailComponent } from './laboratory-application-configuration-detail.component';

describe('LaboratoryApplicationConfigurationDetailComponent', () => {
  let component: LaboratoryApplicationConfigurationDetailComponent;
  let fixture: ComponentFixture<LaboratoryApplicationConfigurationDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LaboratoryApplicationConfigurationDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LaboratoryApplicationConfigurationDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
