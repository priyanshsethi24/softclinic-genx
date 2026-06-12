import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CmnBillingFieldComponent } from './cmn-billing-field.component';

describe('CmnBillingFieldComponent', () => {
  let component: CmnBillingFieldComponent;
  let fixture: ComponentFixture<CmnBillingFieldComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CmnBillingFieldComponent]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CmnBillingFieldComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
