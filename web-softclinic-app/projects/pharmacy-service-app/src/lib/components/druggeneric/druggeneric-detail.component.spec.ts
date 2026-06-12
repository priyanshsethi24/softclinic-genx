import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DruggenericDetailComponent } from './druggeneric-detail.component';

describe('DruggenericDetailComponent', () => {
  let component: DruggenericDetailComponent;
  let fixture: ComponentFixture<DruggenericDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DruggenericDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DruggenericDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
