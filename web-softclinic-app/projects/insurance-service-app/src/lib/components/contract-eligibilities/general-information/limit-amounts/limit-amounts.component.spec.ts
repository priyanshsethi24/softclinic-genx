import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LimitAmountsComponent } from './limit-amounts.component';

describe('LimitAmountsComponent', () => {
  let component: LimitAmountsComponent;
  let fixture: ComponentFixture<LimitAmountsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LimitAmountsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LimitAmountsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
