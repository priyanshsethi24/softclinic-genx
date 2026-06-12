import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EmergencycontactdetailsComponent } from './emergencycontactdetails.component';

describe('EmergencycontactdetailsComponent', () => {
  let component: EmergencycontactdetailsComponent;
  let fixture: ComponentFixture<EmergencycontactdetailsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EmergencycontactdetailsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EmergencycontactdetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
