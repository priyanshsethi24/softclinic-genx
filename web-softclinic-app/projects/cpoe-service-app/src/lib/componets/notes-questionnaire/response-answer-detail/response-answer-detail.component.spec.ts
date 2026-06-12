import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ResponseAnswerDetailComponent } from './response-answer-detail.component';

describe('ResponseAnswerDetailComponent', () => {
  let component: ResponseAnswerDetailComponent;
  let fixture: ComponentFixture<ResponseAnswerDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ResponseAnswerDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ResponseAnswerDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
