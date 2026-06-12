import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { BranchDetailTableComponent } from './branch-detail-table.component';

describe('BranchDetailTableComponent', () => {
  let component: BranchDetailTableComponent;
  let fixture: ComponentFixture<BranchDetailTableComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ BranchDetailTableComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BranchDetailTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
