import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DiagnosisOrProblemHistoryComponent } from './diagnosis-or-problem-history.component';

describe('DiagnosisOrProblemHistoryComponent', () => {
  let component: DiagnosisOrProblemHistoryComponent;
  let fixture: ComponentFixture<DiagnosisOrProblemHistoryComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DiagnosisOrProblemHistoryComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DiagnosisOrProblemHistoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
