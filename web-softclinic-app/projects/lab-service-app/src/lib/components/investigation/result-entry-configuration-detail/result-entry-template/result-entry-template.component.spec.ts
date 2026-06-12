import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ResultEntryTemplateComponent } from './result-entry-template.component';

describe('ResultEntryTemplateComponent', () => {
  let component: ResultEntryTemplateComponent;
  let fixture: ComponentFixture<ResultEntryTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ResultEntryTemplateComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ResultEntryTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
