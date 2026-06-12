import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ChartParameterDetailComponent } from './chart-parameter-detail.component';

describe('ChartParameterDetailComponent', () => {
  let component: ChartParameterDetailComponent;
  let fixture: ComponentFixture<ChartParameterDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ChartParameterDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ChartParameterDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
