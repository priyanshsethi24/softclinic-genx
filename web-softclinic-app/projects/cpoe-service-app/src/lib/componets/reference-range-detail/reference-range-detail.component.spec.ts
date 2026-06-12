import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ReferenceRangeDetailComponent } from './reference-range-detail.component';

describe('ReferenceRangeDetailComponent', () => {
  let component: ReferenceRangeDetailComponent;
  let fixture: ComponentFixture<ReferenceRangeDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ReferenceRangeDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ReferenceRangeDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
