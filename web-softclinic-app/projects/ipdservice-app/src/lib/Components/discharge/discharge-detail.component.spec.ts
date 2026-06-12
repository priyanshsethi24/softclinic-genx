import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DischargeDetailComponent } from './discharge-detail.component';

describe('DischargeDetailComponent', () => {
  let component: DischargeDetailComponent;
  let fixture: ComponentFixture<DischargeDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DischargeDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DischargeDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
