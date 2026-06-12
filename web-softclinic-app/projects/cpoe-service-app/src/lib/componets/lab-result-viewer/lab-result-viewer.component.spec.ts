import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LabResultViewerComponent } from './lab-result-viewer.component';

describe('LabResultViewerComponent', () => {
  let component: LabResultViewerComponent;
  let fixture: ComponentFixture<LabResultViewerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LabResultViewerComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LabResultViewerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
