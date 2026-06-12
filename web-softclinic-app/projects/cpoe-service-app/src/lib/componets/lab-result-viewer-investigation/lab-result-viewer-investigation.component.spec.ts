import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LabResultViewerInvestigationComponent } from './lab-result-viewer-investigation.component';

describe('LabResultViewerInvestigationComponent', () => {
  let component: LabResultViewerInvestigationComponent;
  let fixture: ComponentFixture<LabResultViewerInvestigationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LabResultViewerInvestigationComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LabResultViewerInvestigationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
