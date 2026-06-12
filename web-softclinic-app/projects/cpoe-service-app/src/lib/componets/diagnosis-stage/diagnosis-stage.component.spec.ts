import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DiagnosisStageComponent } from './diagnosis-stage.component';

describe('DiagnosisStageComponent', () => {
  let component: DiagnosisStageComponent;
  let fixture: ComponentFixture<DiagnosisStageComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DiagnosisStageComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DiagnosisStageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
