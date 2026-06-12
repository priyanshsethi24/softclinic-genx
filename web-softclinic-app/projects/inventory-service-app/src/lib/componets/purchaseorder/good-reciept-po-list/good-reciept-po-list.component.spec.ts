import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GoodRecieptPoListComponent } from './good-reciept-po-list.component';

describe('GoodRecieptPoListComponent', () => {
  let component: GoodRecieptPoListComponent;
  let fixture: ComponentFixture<GoodRecieptPoListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ GoodRecieptPoListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(GoodRecieptPoListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
