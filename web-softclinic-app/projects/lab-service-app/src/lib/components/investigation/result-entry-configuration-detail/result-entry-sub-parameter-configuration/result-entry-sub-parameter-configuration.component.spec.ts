import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ResultEntrySubParameterConfigurationComponent } from './result-entry-sub-parameter-configuration.component';

describe('ResultEntrySubParameterConfigurationComponent', () => {
  let component: ResultEntrySubParameterConfigurationComponent;
  let fixture: ComponentFixture<ResultEntrySubParameterConfigurationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ResultEntrySubParameterConfigurationComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ResultEntrySubParameterConfigurationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
