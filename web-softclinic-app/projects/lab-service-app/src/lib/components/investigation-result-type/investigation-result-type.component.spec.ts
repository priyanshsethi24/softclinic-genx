import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { InvestigationResultTypeComponent } from './investigation-result-type.component';

describe('InvestigationResultTypeComponent', () => {
  let component: InvestigationResultTypeComponent;
  let fixture: ComponentFixture<InvestigationResultTypeComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ InvestigationResultTypeComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(InvestigationResultTypeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
