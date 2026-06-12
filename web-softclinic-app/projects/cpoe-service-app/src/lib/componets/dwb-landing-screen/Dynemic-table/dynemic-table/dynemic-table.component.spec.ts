import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DynemicTableComponent } from './dynemic-table.component';

describe('DynemicTableComponent', () => {
  let component: DynemicTableComponent;
  let fixture: ComponentFixture<DynemicTableComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DynemicTableComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DynemicTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
