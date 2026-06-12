import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RejectioncommentsComponent } from './rejectioncomments.component';

describe('RejectioncommentsComponent', () => {
  let component: RejectioncommentsComponent;
  let fixture: ComponentFixture<RejectioncommentsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RejectioncommentsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RejectioncommentsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
