import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListBedtransferComponent } from './list-bedtransfer.component';

describe('ListBedtransferComponent', () => {
  let component: ListBedtransferComponent;
  let fixture: ComponentFixture<ListBedtransferComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ListBedtransferComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ListBedtransferComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
