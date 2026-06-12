import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IPOPDepositDetailsComponent } from './ipopdeposit-details.component';

describe('IPOPDepositDetailsComponent', () => {
  let component: IPOPDepositDetailsComponent;
  let fixture: ComponentFixture<IPOPDepositDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ IPOPDepositDetailsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(IPOPDepositDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
