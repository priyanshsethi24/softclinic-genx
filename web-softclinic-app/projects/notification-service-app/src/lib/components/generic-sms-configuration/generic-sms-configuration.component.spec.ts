import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { GenericSmsConfigurationComponent } from './generic-sms-configuration.component';

describe('GenericSmsConfigurationComponent', () => {
  let component: GenericSmsConfigurationComponent;
  let fixture: ComponentFixture<GenericSmsConfigurationComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ GenericSmsConfigurationComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GenericSmsConfigurationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
