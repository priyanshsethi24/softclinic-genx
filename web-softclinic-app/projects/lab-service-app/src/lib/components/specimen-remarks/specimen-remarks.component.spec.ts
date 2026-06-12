import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SpecimenRemarksComponent } from './specimen-remarks.component';

describe('SpecimenRemarksComponent', () => {
  let component: SpecimenRemarksComponent;
  let fixture: ComponentFixture<SpecimenRemarksComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SpecimenRemarksComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SpecimenRemarksComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
