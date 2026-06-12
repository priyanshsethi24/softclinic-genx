import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ServiceMandatoryQuestionsDetailComponent } from './service-mandatory-questions-detail.component';

describe('ServiceMandatoryQuestionsDetailComponent', () => {
  let component: ServiceMandatoryQuestionsDetailComponent;
  let fixture: ComponentFixture<ServiceMandatoryQuestionsDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ServiceMandatoryQuestionsDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ServiceMandatoryQuestionsDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
