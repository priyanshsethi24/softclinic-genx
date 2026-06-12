import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PatienttypesComponent } from './patienttypes.component';

describe('PatienttypesComponent', () => {
  let component: PatienttypesComponent;
  let fixture: ComponentFixture<PatienttypesComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PatienttypesComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PatienttypesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
