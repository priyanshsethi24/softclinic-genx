import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PatienttypeComponent } from './patienttype.component';

describe('PatienttypeComponent', () => {
  let component: PatienttypeComponent;
  let fixture: ComponentFixture<PatienttypeComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PatienttypeComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PatienttypeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
