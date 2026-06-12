import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DrugclassDetailComponent } from './drugclass-detail.component';

describe('DrugclassDetailComponent', () => {
  let component: DrugclassDetailComponent;
  let fixture: ComponentFixture<DrugclassDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DrugclassDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DrugclassDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
