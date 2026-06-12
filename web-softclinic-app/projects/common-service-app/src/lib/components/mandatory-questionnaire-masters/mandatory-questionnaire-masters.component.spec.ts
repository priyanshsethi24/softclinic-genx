import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { MandatoryQuestionnaireMastersComponent } from './mandatory-questionnaire-masters.component';

describe('MandatoryQuestionnaireMastersComponent', () => {
  let component: MandatoryQuestionnaireMastersComponent;
  let fixture: ComponentFixture<MandatoryQuestionnaireMastersComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ MandatoryQuestionnaireMastersComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MandatoryQuestionnaireMastersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
