import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DiagnosisproblemrecordingComponent } from './diagnosisproblemrecording.component';

describe('DiagnosisproblemrecordingComponent', () => {
  let component: DiagnosisproblemrecordingComponent;
  let fixture: ComponentFixture<DiagnosisproblemrecordingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DiagnosisproblemrecordingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DiagnosisproblemrecordingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
