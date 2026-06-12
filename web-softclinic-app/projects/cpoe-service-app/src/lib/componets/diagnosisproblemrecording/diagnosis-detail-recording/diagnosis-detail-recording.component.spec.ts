import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DiagnosisDetailRecordingComponent } from './diagnosis-detail-recording.component';

describe('DiagnosisDetailRecordingComponent', () => {
  let component: DiagnosisDetailRecordingComponent;
  let fixture: ComponentFixture<DiagnosisDetailRecordingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DiagnosisDetailRecordingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DiagnosisDetailRecordingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
