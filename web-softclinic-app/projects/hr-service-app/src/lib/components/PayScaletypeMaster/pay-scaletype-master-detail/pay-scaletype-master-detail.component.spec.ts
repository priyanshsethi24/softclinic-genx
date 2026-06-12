import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PayScaletypeMasterDetailComponent } from './pay-scaletype-master-detail.component';

describe('PayScaletypeMasterDetailComponent', () => {
  let component: PayScaletypeMasterDetailComponent;
  let fixture: ComponentFixture<PayScaletypeMasterDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PayScaletypeMasterDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PayScaletypeMasterDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
