import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SoapnotestamplateComponent } from './soapnotestamplate.component';

describe('SoapnotestamplateComponent', () => {
  let component: SoapnotestamplateComponent;
  let fixture: ComponentFixture<SoapnotestamplateComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SoapnotestamplateComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SoapnotestamplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
