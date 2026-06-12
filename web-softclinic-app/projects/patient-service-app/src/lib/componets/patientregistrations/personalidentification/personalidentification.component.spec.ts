import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PersonalidentificationComponent } from './personalidentification.component';

describe('PersonalidentificationComponent', () => {
  let component: PersonalidentificationComponent;
  let fixture: ComponentFixture<PersonalidentificationComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PersonalidentificationComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PersonalidentificationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
