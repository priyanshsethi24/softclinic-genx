import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployeeMoreInfoDetailComponent } from './employee-more-info-detail.component';

describe('EmployeeMoreInfoDetailComponent', () => {
  let component: EmployeeMoreInfoDetailComponent;
  let fixture: ComponentFixture<EmployeeMoreInfoDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EmployeeMoreInfoDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EmployeeMoreInfoDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
