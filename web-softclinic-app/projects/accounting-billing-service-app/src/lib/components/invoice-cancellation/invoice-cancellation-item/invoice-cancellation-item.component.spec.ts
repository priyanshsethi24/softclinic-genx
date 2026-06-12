import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InvoiceCancellationItemComponent } from './invoice-cancellation-item.component';

describe('InvoiceCancellationItemComponent', () => {
  let component: InvoiceCancellationItemComponent;
  let fixture: ComponentFixture<InvoiceCancellationItemComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ InvoiceCancellationItemComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(InvoiceCancellationItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
