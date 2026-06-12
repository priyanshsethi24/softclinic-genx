import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ServicesInformationDetailComponent } from './services-information-detail.component';

describe('ServicesInformationDetailComponent', () => {
  let component: ServicesInformationDetailComponent;
  let fixture: ComponentFixture<ServicesInformationDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ServicesInformationDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ServicesInformationDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
