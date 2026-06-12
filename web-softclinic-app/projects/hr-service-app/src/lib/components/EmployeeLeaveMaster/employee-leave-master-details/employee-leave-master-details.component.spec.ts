import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployeeLeaveMasterDetailsComponent } from './employee-leave-master-details.component';

describe('EmployeeLeaveMasterDetailsComponent', () => {
  let component: EmployeeLeaveMasterDetailsComponent;
  let fixture: ComponentFixture<EmployeeLeaveMasterDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EmployeeLeaveMasterDetailsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EmployeeLeaveMasterDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
