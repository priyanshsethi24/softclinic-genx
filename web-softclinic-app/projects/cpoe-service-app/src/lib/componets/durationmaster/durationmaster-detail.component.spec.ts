import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DurationmasterDetailComponent } from './durationmaster-detail.component';

describe('DurationmasterDetailComponent', () => {
  let component: DurationmasterDetailComponent;
  let fixture: ComponentFixture<DurationmasterDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DurationmasterDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DurationmasterDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
