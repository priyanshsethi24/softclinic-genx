import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { InvoiceDetailItemComponent } from './invoice-detail-item.component';

describe('InvoiceDetailItemComponent', () => {
  let component: InvoiceDetailItemComponent;
  let fixture: ComponentFixture<InvoiceDetailItemComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ InvoiceDetailItemComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(InvoiceDetailItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
