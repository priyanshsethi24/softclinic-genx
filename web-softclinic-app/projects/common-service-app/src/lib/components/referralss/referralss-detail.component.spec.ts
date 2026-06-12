import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ReferralssDetailComponent } from './referralss-detail.component';

describe('ReferralssDetailComponent', () => {
  let component: ReferralssDetailComponent;
  let fixture: ComponentFixture<ReferralssDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ReferralssDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ReferralssDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
