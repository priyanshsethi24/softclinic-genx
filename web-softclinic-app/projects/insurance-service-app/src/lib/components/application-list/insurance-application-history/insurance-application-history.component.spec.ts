import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InsuranceApplicationHistoryComponent } from './insurance-application-history.component';

describe('InsuranceApplicationHistoryComponent', () => {
  let component: InsuranceApplicationHistoryComponent;
  let fixture: ComponentFixture<InsuranceApplicationHistoryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ InsuranceApplicationHistoryComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(InsuranceApplicationHistoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
