import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ServiceGroupsComponent } from './service-groups.component';

describe('ServiceGroupsComponent', () => {
  let component: ServiceGroupsComponent;
  let fixture: ComponentFixture<ServiceGroupsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ServiceGroupsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ServiceGroupsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
