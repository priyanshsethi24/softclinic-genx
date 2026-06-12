import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RateplanStandardDefinitionComponent } from './rateplan-standard-definition.component';

describe('RateplanStandardDefinitionComponent', () => {
  let component: RateplanStandardDefinitionComponent;
  let fixture: ComponentFixture<RateplanStandardDefinitionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RateplanStandardDefinitionComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RateplanStandardDefinitionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
