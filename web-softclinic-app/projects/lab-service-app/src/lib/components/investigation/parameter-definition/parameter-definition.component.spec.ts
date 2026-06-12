import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ParameterDefinitionComponent } from './parameter-definition.component';

describe('ParameterDefinitionComponent', () => {
  let component: ParameterDefinitionComponent;
  let fixture: ComponentFixture<ParameterDefinitionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ParameterDefinitionComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ParameterDefinitionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
