import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StandardServicedetailsComponent } from './standard-servicedetails.component';

describe('StandardServicedetailsComponent', () => {
  let component: StandardServicedetailsComponent;
  let fixture: ComponentFixture<StandardServicedetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ StandardServicedetailsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(StandardServicedetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
