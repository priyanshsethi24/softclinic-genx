import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RateplanDefinitionComponent } from './rateplan-definition.component';

describe('RateplanDefinitionComponent', () => {
  let component: RateplanDefinitionComponent;
  let fixture: ComponentFixture<RateplanDefinitionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RateplanDefinitionComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RateplanDefinitionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
