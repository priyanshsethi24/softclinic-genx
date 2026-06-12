import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RejectioncommentsDetailComponent } from './rejectioncomments-detail.component';

describe('RejectioncommentsDetailComponent', () => {
  let component: RejectioncommentsDetailComponent;
  let fixture: ComponentFixture<RejectioncommentsDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RejectioncommentsDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RejectioncommentsDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
