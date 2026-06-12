import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WardManagementComponent } from './ward-management.component';

describe('WardManagementComponent', () => {
  let component: WardManagementComponent;
  let fixture: ComponentFixture<WardManagementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ WardManagementComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WardManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
