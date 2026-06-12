import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GeneralConfigurationtwithOptionComponent } from './general-configurationtwith-option.component';

describe('GeneralConfigurationtwithOptionComponent', () => {
  let component: GeneralConfigurationtwithOptionComponent;
  let fixture: ComponentFixture<GeneralConfigurationtwithOptionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ GeneralConfigurationtwithOptionComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(GeneralConfigurationtwithOptionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
