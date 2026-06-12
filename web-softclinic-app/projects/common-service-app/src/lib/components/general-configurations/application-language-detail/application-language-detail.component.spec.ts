import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApplicationLanguageDetailComponent } from './application-language-detail.component';

describe('ApplicationLanguageDetailComponent', () => {
  let component: ApplicationLanguageDetailComponent;
  let fixture: ComponentFixture<ApplicationLanguageDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ApplicationLanguageDetailComponent]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ApplicationLanguageDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
