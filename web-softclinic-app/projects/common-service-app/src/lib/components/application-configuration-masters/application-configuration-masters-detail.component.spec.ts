import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApplicationConfigurationMastersDetailComponent } from './application-configuration-masters-detail.component';

describe('ApplicationConfigurationMastersDetailComponent', () => {
  let component: ApplicationConfigurationMastersDetailComponent;
  let fixture: ComponentFixture<ApplicationConfigurationMastersDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ApplicationConfigurationMastersDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ApplicationConfigurationMastersDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
