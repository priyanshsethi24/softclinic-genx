import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RateSearchCriteriaComponent } from './rate-search-criteria.component';

describe('RateSearchCriteriaComponent', () => {
  let component: RateSearchCriteriaComponent;
  let fixture: ComponentFixture<RateSearchCriteriaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RateSearchCriteriaComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RateSearchCriteriaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
