import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BedTransferDetailComponent } from './bed-transfer-detail.component';

describe('BedTransferDetailComponent', () => {
  let component: BedTransferDetailComponent;
  let fixture: ComponentFixture<BedTransferDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BedTransferDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BedTransferDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
