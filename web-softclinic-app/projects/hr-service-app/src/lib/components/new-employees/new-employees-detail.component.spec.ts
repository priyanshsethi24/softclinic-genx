import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NewEmployeesDetailComponent } from './new-employees-detail.component';

describe('NewEmployeesDetailComponent', () => {
  let component: NewEmployeesDetailComponent;
  let fixture: ComponentFixture<NewEmployeesDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ NewEmployeesDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(NewEmployeesDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
