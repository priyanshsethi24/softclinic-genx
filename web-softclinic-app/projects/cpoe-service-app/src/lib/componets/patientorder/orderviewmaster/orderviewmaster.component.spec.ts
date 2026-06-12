import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { OrderviewmasterComponent } from './orderviewmaster.component';

describe('OrderviewmasterComponent', () => {
  let component: OrderviewmasterComponent;
  let fixture: ComponentFixture<OrderviewmasterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ OrderviewmasterComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(OrderviewmasterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
