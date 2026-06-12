import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DrugfomDetailComponent } from './drugfom-detail.component';

describe('DrugfomDetailComponent', () => {
  let component: DrugfomDetailComponent;
  let fixture: ComponentFixture<DrugfomDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DrugfomDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DrugfomDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
