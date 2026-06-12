import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DrugGenericComponent } from './drug-generic.component';

describe('DrugGenericComponent', () => {
  let component: DrugGenericComponent;
  let fixture: ComponentFixture<DrugGenericComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DrugGenericComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DrugGenericComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
