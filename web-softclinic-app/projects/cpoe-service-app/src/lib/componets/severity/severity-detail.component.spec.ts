import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SeverityDetailComponent } from './severity-detail.component';

describe('SeverityDetailComponent', () => {
  let component: SeverityDetailComponent;
  let fixture: ComponentFixture<SeverityDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [SeverityDetailComponent]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SeverityDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
