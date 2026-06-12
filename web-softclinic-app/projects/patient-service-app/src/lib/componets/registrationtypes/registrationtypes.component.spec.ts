import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RegistrationtypesComponent } from './registrationtypes.component';

describe('RegistrationtypesComponent', () => {
  let component: RegistrationtypesComponent;
  let fixture: ComponentFixture<RegistrationtypesComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ RegistrationtypesComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RegistrationtypesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
