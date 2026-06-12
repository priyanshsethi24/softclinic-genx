import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RefundsModalComponent } from './refunds-modal.component';

describe('RefundsModalComponent', () => {
  let component: RefundsModalComponent;
  let fixture: ComponentFixture<RefundsModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RefundsModalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RefundsModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
