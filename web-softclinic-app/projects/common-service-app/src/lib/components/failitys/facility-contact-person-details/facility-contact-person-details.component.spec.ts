import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FacilityContactPersonDetailsComponent } from './facility-contact-person-details.component';

describe('FacilityContactPersonDetailsComponent', () => {
  let component: FacilityContactPersonDetailsComponent;
  let fixture: ComponentFixture<FacilityContactPersonDetailsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FacilityContactPersonDetailsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FacilityContactPersonDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
