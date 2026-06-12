import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { MandatoryQuestionnaireMastersDetailComponent } from './mandatory-questionnaire-masters-detail.component';

describe('MandatoryQuestionnaireMastersDetailComponent', () => {
  let component: MandatoryQuestionnaireMastersDetailComponent;
  let fixture: ComponentFixture<MandatoryQuestionnaireMastersDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ MandatoryQuestionnaireMastersDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MandatoryQuestionnaireMastersDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
