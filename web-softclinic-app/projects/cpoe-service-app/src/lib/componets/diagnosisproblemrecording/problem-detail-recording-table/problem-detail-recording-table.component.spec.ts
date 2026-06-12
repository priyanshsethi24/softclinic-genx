import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ProblemDetailRecordingTableComponent } from './problem-detail-recording-table.component';

describe('ProblemDetailRecordingTableComponent', () => {
  let component: ProblemDetailRecordingTableComponent;
  let fixture: ComponentFixture<ProblemDetailRecordingTableComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ProblemDetailRecordingTableComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ProblemDetailRecordingTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
