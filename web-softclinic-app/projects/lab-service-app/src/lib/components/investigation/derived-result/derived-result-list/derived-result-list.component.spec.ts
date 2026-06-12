import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DerivedResultListComponent } from './derived-result-list.component';

describe('DerivedResultListComponent', () => {
  let component: DerivedResultListComponent;
  let fixture: ComponentFixture<DerivedResultListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DerivedResultListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DerivedResultListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
