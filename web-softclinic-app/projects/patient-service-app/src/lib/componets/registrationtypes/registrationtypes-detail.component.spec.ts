import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RegistrationtypesDetailComponent } from './registrationtypes-detail.component';

describe('RegistrationtypesDetailComponent', () => {
  let component: RegistrationtypesDetailComponent;
  let fixture: ComponentFixture<RegistrationtypesDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ RegistrationtypesDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RegistrationtypesDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
