import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AllegryCategoryComponent } from './allegry-category.component';

describe('AllegryCategoryComponent', () => {
  let component: AllegryCategoryComponent;
  let fixture: ComponentFixture<AllegryCategoryComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AllegryCategoryComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AllegryCategoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
