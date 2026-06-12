import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DiagnosesOrProblemListComponent } from './diagnoses-or-problem-list.component';

describe('DiagnosesOrProblemListComponent', () => {
  let component: DiagnosesOrProblemListComponent;
  let fixture: ComponentFixture<DiagnosesOrProblemListComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DiagnosesOrProblemListComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DiagnosesOrProblemListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
