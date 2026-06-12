import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormulaConfigurationToolComponent } from './formula-configuration-tool.component';

describe('FormulaConfigurationToolComponent', () => {
  let component: FormulaConfigurationToolComponent;
  let fixture: ComponentFixture<FormulaConfigurationToolComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FormulaConfigurationToolComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FormulaConfigurationToolComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
