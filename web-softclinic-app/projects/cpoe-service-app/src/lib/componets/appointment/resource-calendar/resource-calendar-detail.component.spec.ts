import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ResourceCalendarDetailComponent } from './resource-calendar-detail.component';

describe('ResourceCalendarDetailComponent', () => {
  let component: ResourceCalendarDetailComponent;
  let fixture: ComponentFixture<ResourceCalendarDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ResourceCalendarDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ResourceCalendarDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
