import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrganisationBedwiseComponent } from './organisation-bedwise.component';

describe('OrganisationBedwiseComponent', () => {
  let component: OrganisationBedwiseComponent;
  let fixture: ComponentFixture<OrganisationBedwiseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ OrganisationBedwiseComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(OrganisationBedwiseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
