import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { InvestigationMoreInfoComponent } from './investigation-more-info.component';

describe('InvestigationMoreInfoComponent', () => {
  let component: InvestigationMoreInfoComponent;
  let fixture: ComponentFixture<InvestigationMoreInfoComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ InvestigationMoreInfoComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(InvestigationMoreInfoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
