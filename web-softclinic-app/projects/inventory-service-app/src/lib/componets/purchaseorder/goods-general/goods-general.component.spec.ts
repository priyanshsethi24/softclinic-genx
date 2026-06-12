import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GoodsGeneralComponent } from './goods-general.component';

describe('GoodsGeneralComponent', () => {
  let component: GoodsGeneralComponent;
  let fixture: ComponentFixture<GoodsGeneralComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ GoodsGeneralComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(GoodsGeneralComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
