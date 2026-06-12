import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TabSettlementComponent } from './tab-settlement.component';

describe('TabSettlementComponent', () => {
  let component: TabSettlementComponent;
  let fixture: ComponentFixture<TabSettlementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TabSettlementComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TabSettlementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
