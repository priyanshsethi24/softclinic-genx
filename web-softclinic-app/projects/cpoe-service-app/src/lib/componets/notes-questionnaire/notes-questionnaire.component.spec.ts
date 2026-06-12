import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { NotesQuestionnaireComponent } from './notes-questionnaire.component';

describe('NotesQuestionnaireComponent', () => {
  let component: NotesQuestionnaireComponent;
  let fixture: ComponentFixture<NotesQuestionnaireComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ NotesQuestionnaireComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(NotesQuestionnaireComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
