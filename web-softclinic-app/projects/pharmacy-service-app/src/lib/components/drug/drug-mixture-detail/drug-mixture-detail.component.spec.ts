import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DrugMixtureDetailComponent } from './drug-mixture-detail.component';

describe('DrugMixtureDetailComponent', () => {
  let component: DrugMixtureDetailComponent;
  let fixture: ComponentFixture<DrugMixtureDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DrugMixtureDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DrugMixtureDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
