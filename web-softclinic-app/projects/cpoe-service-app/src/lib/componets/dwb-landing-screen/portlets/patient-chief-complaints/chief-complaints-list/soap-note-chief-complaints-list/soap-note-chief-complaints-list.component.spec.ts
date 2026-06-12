import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SoapNoteChiefComplaintsListComponent } from './soap-note-chief-complaints-list.component';

describe('SoapNoteChiefComplaintsListComponent', () => {
  let component: SoapNoteChiefComplaintsListComponent;
  let fixture: ComponentFixture<SoapNoteChiefComplaintsListComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SoapNoteChiefComplaintsListComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SoapNoteChiefComplaintsListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
