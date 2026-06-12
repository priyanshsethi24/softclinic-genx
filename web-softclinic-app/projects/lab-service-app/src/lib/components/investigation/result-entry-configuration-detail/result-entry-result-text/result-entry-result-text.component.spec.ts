import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ResultEntryResultTextComponent } from './result-entry-result-text.component';

describe('ResultEntryResultTextComponent', () => {
  let component: ResultEntryResultTextComponent;
  let fixture: ComponentFixture<ResultEntryResultTextComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ResultEntryResultTextComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ResultEntryResultTextComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
