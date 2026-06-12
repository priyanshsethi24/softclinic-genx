import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ExceptionTaxConfigurationComponent } from './exception-tax-configuration.component';

describe('ExceptionTaxConfigurationComponent', () => {
  let component: ExceptionTaxConfigurationComponent;
  let fixture: ComponentFixture<ExceptionTaxConfigurationComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ExceptionTaxConfigurationComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ExceptionTaxConfigurationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
