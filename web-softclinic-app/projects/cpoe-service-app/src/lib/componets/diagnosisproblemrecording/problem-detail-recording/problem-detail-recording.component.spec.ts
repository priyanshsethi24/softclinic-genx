import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ProblemDetailRecordingComponent } from './problem-detail-recording.component';

describe('ProblemDetailRecordingComponent', () => {
  let component: ProblemDetailRecordingComponent;
  let fixture: ComponentFixture<ProblemDetailRecordingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ProblemDetailRecordingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ProblemDetailRecordingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
