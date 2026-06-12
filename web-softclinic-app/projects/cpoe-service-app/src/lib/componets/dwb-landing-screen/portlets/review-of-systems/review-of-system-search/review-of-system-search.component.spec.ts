import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ReviewOfSystemSearchComponent } from './review-of-system-search.component';

describe('ReviewOfSystemSearchComponent', () => {
  let component: ReviewOfSystemSearchComponent;
  let fixture: ComponentFixture<ReviewOfSystemSearchComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ReviewOfSystemSearchComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ReviewOfSystemSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
