import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SoapNoteListComponent } from './soap-note-list.component';

describe('SoapNoteListComponent', () => {
  let component: SoapNoteListComponent;
  let fixture: ComponentFixture<SoapNoteListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SoapNoteListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SoapNoteListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
