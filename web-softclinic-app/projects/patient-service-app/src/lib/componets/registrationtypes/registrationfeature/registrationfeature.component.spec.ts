import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RegistrationfeatureComponent } from './registrationfeature.component';

describe('RegistrationfeatureComponent', () => {
  let component: RegistrationfeatureComponent;
  let fixture: ComponentFixture<RegistrationfeatureComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ RegistrationfeatureComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RegistrationfeatureComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
