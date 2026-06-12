import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SettlementdetailsComponent } from './settlementdetails.component';

describe('SettlementdetailsComponent', () => {
  let component: SettlementdetailsComponent;
  let fixture: ComponentFixture<SettlementdetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SettlementdetailsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SettlementdetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
