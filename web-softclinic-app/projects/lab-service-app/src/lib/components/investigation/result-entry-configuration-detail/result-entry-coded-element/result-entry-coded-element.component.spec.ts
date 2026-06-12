import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ResultEntryCodedElementComponent } from './result-entry-coded-element.component';

describe('ResultEntryCodedElementComponent', () => {
  let component: ResultEntryCodedElementComponent;
  let fixture: ComponentFixture<ResultEntryCodedElementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ResultEntryCodedElementComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ResultEntryCodedElementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
