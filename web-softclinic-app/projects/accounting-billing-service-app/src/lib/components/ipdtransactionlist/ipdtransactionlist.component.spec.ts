import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IpdtransactionlistComponent } from './ipdtransactionlist.component';

describe('IpdtransactionlistComponent', () => {
  let component: IpdtransactionlistComponent;
  let fixture: ComponentFixture<IpdtransactionlistComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ IpdtransactionlistComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(IpdtransactionlistComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
