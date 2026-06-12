import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InvestigationAnaliyticsModalComponent } from './investigation-analiytics-modal.component';

describe('InvestigationAnaliyticsModalComponent', () => {
  let component: InvestigationAnaliyticsModalComponent;
  let fixture: ComponentFixture<InvestigationAnaliyticsModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ InvestigationAnaliyticsModalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(InvestigationAnaliyticsModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
