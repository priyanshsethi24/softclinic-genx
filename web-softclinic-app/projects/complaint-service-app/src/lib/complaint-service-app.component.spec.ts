import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ComplaintServiceAppComponent } from './complaint-service-app.component';

describe('ComplaintServiceAppComponent', () => {
  let component: ComplaintServiceAppComponent;
  let fixture: ComponentFixture<ComplaintServiceAppComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ComplaintServiceAppComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ComplaintServiceAppComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
