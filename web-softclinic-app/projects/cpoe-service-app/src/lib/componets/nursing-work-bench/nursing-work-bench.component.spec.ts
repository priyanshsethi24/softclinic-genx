import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NursingWorkBenchComponent } from './nursing-work-bench.component';

describe('NursingWorkBenchComponent', () => {
  let component: NursingWorkBenchComponent;
  let fixture: ComponentFixture<NursingWorkBenchComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ NursingWorkBenchComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(NursingWorkBenchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
