import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RateServiceDetailsComponent } from './rate-service-details.component';

describe('RateServiceDetailsComponent', () => {
  let component: RateServiceDetailsComponent;
  let fixture: ComponentFixture<RateServiceDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RateServiceDetailsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RateServiceDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
