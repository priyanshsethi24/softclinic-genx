import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SearchFilterDetailsComponent } from './search-filter-details.component';

describe('SearchFilterDetailsComponent', () => {
  let component: SearchFilterDetailsComponent;
  let fixture: ComponentFixture<SearchFilterDetailsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SearchFilterDetailsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SearchFilterDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
