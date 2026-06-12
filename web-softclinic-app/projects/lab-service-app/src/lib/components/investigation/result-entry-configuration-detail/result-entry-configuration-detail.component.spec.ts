import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ResultEntryConfigurationDetailComponent } from './result-entry-configuration-detail.component';

describe('ResultEntryConfigurationDetailComponent', () => {
  let component: ResultEntryConfigurationDetailComponent;
  let fixture: ComponentFixture<ResultEntryConfigurationDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ResultEntryConfigurationDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ResultEntryConfigurationDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
