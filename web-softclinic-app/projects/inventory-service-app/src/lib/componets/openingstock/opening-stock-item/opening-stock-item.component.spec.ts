import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OpeningStockItemComponent } from './opening-stock-item.component';

describe('OpeningStockItemComponent', () => {
  let component: OpeningStockItemComponent;
  let fixture: ComponentFixture<OpeningStockItemComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ OpeningStockItemComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(OpeningStockItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
