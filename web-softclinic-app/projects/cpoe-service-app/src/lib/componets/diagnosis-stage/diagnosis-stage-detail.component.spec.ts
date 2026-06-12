import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DiagnosisStageDetailComponent } from './diagnosis-stage-detail.component';

describe('DiagnosisStageDetailComponent', () => {
  let component: DiagnosisStageDetailComponent;
  let fixture: ComponentFixture<DiagnosisStageDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DiagnosisStageDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DiagnosisStageDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
