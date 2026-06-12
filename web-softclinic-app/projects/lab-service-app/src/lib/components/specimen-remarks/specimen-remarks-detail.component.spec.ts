import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SpecimenRemarksDetailComponent } from './specimen-remarks-detail.component';

describe('SpecimenRemarksDetailComponent', () => {
  let component: SpecimenRemarksDetailComponent;
  let fixture: ComponentFixture<SpecimenRemarksDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SpecimenRemarksDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SpecimenRemarksDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
