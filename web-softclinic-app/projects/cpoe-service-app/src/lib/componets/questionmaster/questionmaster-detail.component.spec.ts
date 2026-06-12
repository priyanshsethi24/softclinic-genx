import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { QuestionmasterDetailComponent } from './questionmaster-detail.component';

describe('QuestionmasterDetailComponent', () => {
  let component: QuestionmasterDetailComponent;
  let fixture: ComponentFixture<QuestionmasterDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ QuestionmasterDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(QuestionmasterDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
