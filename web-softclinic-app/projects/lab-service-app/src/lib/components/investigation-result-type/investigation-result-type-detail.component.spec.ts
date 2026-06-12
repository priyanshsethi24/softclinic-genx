import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { InvestigationResultTypeDetailComponent } from './investigation-result-type-detail.component';

describe('InvestigationResultTypeDetailComponent', () => {
  let component: InvestigationResultTypeDetailComponent;
  let fixture: ComponentFixture<InvestigationResultTypeDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ InvestigationResultTypeDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(InvestigationResultTypeDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
