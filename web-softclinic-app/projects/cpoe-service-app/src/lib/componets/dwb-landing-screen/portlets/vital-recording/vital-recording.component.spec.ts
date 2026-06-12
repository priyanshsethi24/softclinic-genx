import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { VitalRecordingComponent } from './vital-recording.component';

describe('VitalRecordingComponent', () => {
  let component: VitalRecordingComponent;
  let fixture: ComponentFixture<VitalRecordingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ VitalRecordingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(VitalRecordingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
