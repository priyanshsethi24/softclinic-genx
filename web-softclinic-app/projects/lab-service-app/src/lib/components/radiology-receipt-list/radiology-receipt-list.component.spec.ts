import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RadiologyReceiptListComponent } from './radiology-receipt-list.component';

describe('RadiologyReceiptListComponent', () => {
  let component: RadiologyReceiptListComponent;
  let fixture: ComponentFixture<RadiologyReceiptListComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ RadiologyReceiptListComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RadiologyReceiptListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
