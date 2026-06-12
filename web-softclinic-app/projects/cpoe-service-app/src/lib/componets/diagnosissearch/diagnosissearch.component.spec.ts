import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DiagnosissearchComponent } from './diagnosissearch.component';

describe('DiagnosissearchComponent', () => {
  let component: DiagnosissearchComponent;
  let fixture: ComponentFixture<DiagnosissearchComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DiagnosissearchComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DiagnosissearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
