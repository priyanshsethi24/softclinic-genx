import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DerivedResultComponent } from './derived-result.component';

describe('DerivedResultComponent', () => {
  let component: DerivedResultComponent;
  let fixture: ComponentFixture<DerivedResultComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DerivedResultComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DerivedResultComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
