import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdmissionNotesComponent } from './admission-notes.component';

describe('AdmissionNotesComponent', () => {
  let component: AdmissionNotesComponent;
  let fixture: ComponentFixture<AdmissionNotesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdmissionNotesComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AdmissionNotesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
