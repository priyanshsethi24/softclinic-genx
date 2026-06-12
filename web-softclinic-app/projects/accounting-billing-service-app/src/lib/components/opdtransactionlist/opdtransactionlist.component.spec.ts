import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OpdtransactionlistComponent } from './opdtransactionlist.component';

describe('OpdtransactionlistComponent', () => {
  let component: OpdtransactionlistComponent;
  let fixture: ComponentFixture<OpdtransactionlistComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ OpdtransactionlistComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(OpdtransactionlistComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
