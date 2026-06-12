import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DynemicTableDetailComponent } from './dynemic-table-detail.component';

describe('DynemicTableDetailComponent', () => {
  let component: DynemicTableDetailComponent;
  let fixture: ComponentFixture<DynemicTableDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DynemicTableDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DynemicTableDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
