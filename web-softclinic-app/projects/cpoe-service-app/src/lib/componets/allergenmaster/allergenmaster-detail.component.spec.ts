import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AllergenmasterDetailComponent } from './allergenmaster-detail.component';

describe('AllergenmasterDetailComponent', () => {
  let component: AllergenmasterDetailComponent;
  let fixture: ComponentFixture<AllergenmasterDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AllergenmasterDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AllergenmasterDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
