import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AllergenmasterComponent } from './allergenmaster.component';

describe('AllergenmasterComponent', () => {
  let component: AllergenmasterComponent;
  let fixture: ComponentFixture<AllergenmasterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AllergenmasterComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AllergenmasterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
