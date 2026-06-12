import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ResultEntryParameterConfigurationComponent } from './result-entry-parameter-configuration.component';

describe('ResultEntryParameterConfigurationComponent', () => {
  let component: ResultEntryParameterConfigurationComponent;
  let fixture: ComponentFixture<ResultEntryParameterConfigurationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ResultEntryParameterConfigurationComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ResultEntryParameterConfigurationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
