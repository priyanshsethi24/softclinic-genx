import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PayScaletypeMasterComponent } from './pay-scaletype-master.component';

describe('PayScaletypeMasterComponent', () => {
  let component: PayScaletypeMasterComponent;
  let fixture: ComponentFixture<PayScaletypeMasterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PayScaletypeMasterComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PayScaletypeMasterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
