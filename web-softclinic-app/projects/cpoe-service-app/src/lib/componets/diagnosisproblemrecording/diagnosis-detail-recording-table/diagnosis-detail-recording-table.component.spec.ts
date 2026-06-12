import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DiagnosisDetailRecordingTableComponent } from './diagnosis-detail-recording-table.component';

describe('DiagnosisDetailRecordingTableComponent', () => {
  let component: DiagnosisDetailRecordingTableComponent;
  let fixture: ComponentFixture<DiagnosisDetailRecordingTableComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DiagnosisDetailRecordingTableComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DiagnosisDetailRecordingTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
