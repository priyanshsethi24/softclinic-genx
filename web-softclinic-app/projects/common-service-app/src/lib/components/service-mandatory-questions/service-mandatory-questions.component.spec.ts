import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ServiceMandatoryQuestionsComponent } from './service-mandatory-questions.component';

describe('ServiceMandatoryQuestionsComponent', () => {
  let component: ServiceMandatoryQuestionsComponent;
  let fixture: ComponentFixture<ServiceMandatoryQuestionsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ServiceMandatoryQuestionsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ServiceMandatoryQuestionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
