import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { QuestiontemplateDetailComponent } from './questiontemplate-detail.component';

describe('QuestiontemplateDetailComponent', () => {
  let component: QuestiontemplateDetailComponent;
  let fixture: ComponentFixture<QuestiontemplateDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ QuestiontemplateDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(QuestiontemplateDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
