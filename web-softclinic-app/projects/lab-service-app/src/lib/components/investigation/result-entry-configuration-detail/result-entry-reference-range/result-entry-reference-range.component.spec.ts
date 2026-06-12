import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ResultEntryReferenceRangeComponent } from './result-entry-reference-range.component';

describe('ResultEntryReferenceRangeComponent', () => {
  let component: ResultEntryReferenceRangeComponent;
  let fixture: ComponentFixture<ResultEntryReferenceRangeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ResultEntryReferenceRangeComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ResultEntryReferenceRangeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
