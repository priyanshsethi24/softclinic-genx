import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DiagnosisTreeViewComponent } from './diagnosis-tree-view.component';

describe('DiagnosisTreeViewComponent', () => {
  let component: DiagnosisTreeViewComponent;
  let fixture: ComponentFixture<DiagnosisTreeViewComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DiagnosisTreeViewComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DiagnosisTreeViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
