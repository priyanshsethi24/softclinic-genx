import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PayScaleMasterDetailComponent } from './pay-scale-master-detail.component';

describe('PayScaleMasterDetailComponent', () => {
  let component: PayScaleMasterDetailComponent;
  let fixture: ComponentFixture<PayScaleMasterDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PayScaleMasterDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PayScaleMasterDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
