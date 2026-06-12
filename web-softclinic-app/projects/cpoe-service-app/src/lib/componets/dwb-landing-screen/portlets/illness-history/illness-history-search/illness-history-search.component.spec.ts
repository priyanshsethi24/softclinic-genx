import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { IllnessHistorySearchComponent } from './illness-history-search.component';

describe('IllnessHistorySearchComponent', () => {
  let component: IllnessHistorySearchComponent;
  let fixture: ComponentFixture<IllnessHistorySearchComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ IllnessHistorySearchComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(IllnessHistorySearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
