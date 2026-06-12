import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SoapnotestamplatedetailsComponent } from './soapnotestamplatedetails.component';

describe('SoapnotestamplatedetailsComponent', () => {
  let component: SoapnotestamplatedetailsComponent;
  let fixture: ComponentFixture<SoapnotestamplatedetailsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [SoapnotestamplatedetailsComponent]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SoapnotestamplatedetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
