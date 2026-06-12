import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SettlementgeneralComponent } from './settlementgeneral.component';

describe('SettlementgeneralComponent', () => {
  let component: SettlementgeneralComponent;
  let fixture: ComponentFixture<SettlementgeneralComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SettlementgeneralComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SettlementgeneralComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
