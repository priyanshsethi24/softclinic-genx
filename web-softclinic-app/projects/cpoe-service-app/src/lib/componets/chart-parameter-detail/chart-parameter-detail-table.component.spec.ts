import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ChartParameterDetailTableComponent } from './chart-parameter-detail-table.component';

describe('ChartParameterDetailTableComponent', () => {
  let component: ChartParameterDetailTableComponent;
  let fixture: ComponentFixture<ChartParameterDetailTableComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ChartParameterDetailTableComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ChartParameterDetailTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
