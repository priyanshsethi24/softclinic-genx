import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { InvestigationProfileComponent } from './investigation-profile.component';

describe('InvestigationProfileComponent', () => {
  let component: InvestigationProfileComponent;
  let fixture: ComponentFixture<InvestigationProfileComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ InvestigationProfileComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(InvestigationProfileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
