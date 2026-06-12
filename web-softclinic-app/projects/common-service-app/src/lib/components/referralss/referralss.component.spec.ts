import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ReferralssComponent } from './referralss.component';

describe('ReferralssComponent', () => {
  let component: ReferralssComponent;
  let fixture: ComponentFixture<ReferralssComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ReferralssComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ReferralssComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
