import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { NotesQuestionnaireDetailComponent } from './notes-questionnaire-detail.component';

describe('NotesQuestionnaireDetailComponent', () => {
  let component: NotesQuestionnaireDetailComponent;
  let fixture: ComponentFixture<NotesQuestionnaireDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ NotesQuestionnaireDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(NotesQuestionnaireDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
