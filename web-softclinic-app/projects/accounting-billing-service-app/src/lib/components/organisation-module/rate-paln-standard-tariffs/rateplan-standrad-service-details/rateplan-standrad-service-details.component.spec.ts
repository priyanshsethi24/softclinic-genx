import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RateplanStandradServiceDetailsComponent } from './rateplan-standrad-service-details.component';

describe('RateplanStandradServiceDetailsComponent', () => {
  let component: RateplanStandradServiceDetailsComponent;
  let fixture: ComponentFixture<RateplanStandradServiceDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RateplanStandradServiceDetailsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RateplanStandradServiceDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
