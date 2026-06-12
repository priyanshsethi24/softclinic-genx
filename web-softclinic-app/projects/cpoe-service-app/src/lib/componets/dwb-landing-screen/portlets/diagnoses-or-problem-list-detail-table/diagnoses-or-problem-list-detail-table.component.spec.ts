import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DiagnosesOrProblemListDetailTableComponent } from './diagnoses-or-problem-list-detail-table.component';

describe('DiagnosesOrProblemListDetailTableComponent', () => {
  let component: DiagnosesOrProblemListDetailTableComponent;
  let fixture: ComponentFixture<DiagnosesOrProblemListDetailTableComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DiagnosesOrProblemListDetailTableComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DiagnosesOrProblemListDetailTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
