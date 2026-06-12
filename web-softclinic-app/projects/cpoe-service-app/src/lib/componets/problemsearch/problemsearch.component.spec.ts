import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ProblemsearchComponent } from './problemsearch.component';

describe('ProblemsearchComponent', () => {
  let component: ProblemsearchComponent;
  let fixture: ComponentFixture<ProblemsearchComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ProblemsearchComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ProblemsearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
