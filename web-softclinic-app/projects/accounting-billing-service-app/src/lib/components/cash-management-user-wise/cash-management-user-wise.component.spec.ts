import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CashManagementUserWiseComponent } from './cash-management-user-wise.component';

describe('CashManagementUserWiseComponent', () => {
  let component: CashManagementUserWiseComponent;
  let fixture: ComponentFixture<CashManagementUserWiseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CashManagementUserWiseComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CashManagementUserWiseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
