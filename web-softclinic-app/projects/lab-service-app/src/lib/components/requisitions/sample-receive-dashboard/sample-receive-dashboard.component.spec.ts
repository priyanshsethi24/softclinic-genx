import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SampleReceiveDashboardComponent } from './sample-receive-dashboard.component';

describe('SampleReceiveDashboardComponent', () => {
  let component: SampleReceiveDashboardComponent;
  let fixture: ComponentFixture<SampleReceiveDashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SampleReceiveDashboardComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SampleReceiveDashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
