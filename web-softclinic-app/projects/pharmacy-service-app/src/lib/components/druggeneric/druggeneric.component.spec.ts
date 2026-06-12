import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DruggenericComponent } from './druggeneric.component';

describe('DruggenericComponent', () => {
  let component: DruggenericComponent;
  let fixture: ComponentFixture<DruggenericComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DruggenericComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DruggenericComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
