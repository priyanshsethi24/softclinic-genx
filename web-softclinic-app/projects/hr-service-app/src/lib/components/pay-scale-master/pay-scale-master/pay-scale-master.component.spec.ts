import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PayScaleMasterComponent } from './pay-scale-master.component';

describe('PayScaleMasterComponent', () => {
  let component: PayScaleMasterComponent;
  let fixture: ComponentFixture<PayScaleMasterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PayScaleMasterComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PayScaleMasterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
