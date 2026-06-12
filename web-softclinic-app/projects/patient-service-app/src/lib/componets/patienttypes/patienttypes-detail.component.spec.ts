import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PatienttypesDetailComponent } from './patienttypes-detail.component';

describe('PatienttypesDetailComponent', () => {
  let component: PatienttypesDetailComponent;
  let fixture: ComponentFixture<PatienttypesDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PatienttypesDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PatienttypesDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
