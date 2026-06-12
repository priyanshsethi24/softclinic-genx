import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OpeningStockDetailComponent } from './opening-stock-detail.component';

describe('OpeningStockDetailComponent', () => {
  let component: OpeningStockDetailComponent;
  let fixture: ComponentFixture<OpeningStockDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ OpeningStockDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(OpeningStockDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
