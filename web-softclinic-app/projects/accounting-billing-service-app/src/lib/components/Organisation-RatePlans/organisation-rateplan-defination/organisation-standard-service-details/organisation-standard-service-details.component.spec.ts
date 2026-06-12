import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrganisationStandardServiceDetailsComponent } from './organisation-standard-service-details.component';

describe('OrganisationStandardServiceDetailsComponent', () => {
  let component: OrganisationStandardServiceDetailsComponent;
  let fixture: ComponentFixture<OrganisationStandardServiceDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ OrganisationStandardServiceDetailsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(OrganisationStandardServiceDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
