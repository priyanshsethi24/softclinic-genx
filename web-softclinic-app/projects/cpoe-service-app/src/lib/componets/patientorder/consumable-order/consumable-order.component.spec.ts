import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ConsumableOrderComponent } from './consumable-order.component';

describe('ConsumableOrderComponent', () => {
  let component: ConsumableOrderComponent;
  let fixture: ComponentFixture<ConsumableOrderComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ConsumableOrderComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ConsumableOrderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
