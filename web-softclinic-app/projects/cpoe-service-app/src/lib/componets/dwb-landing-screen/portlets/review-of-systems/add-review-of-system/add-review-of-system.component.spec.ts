import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AddReviewOfSystemComponent } from './add-review-of-system.component';

describe('AddReviewOfSystemComponent', () => {
  let component: AddReviewOfSystemComponent;
  let fixture: ComponentFixture<AddReviewOfSystemComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AddReviewOfSystemComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddReviewOfSystemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
