import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListMisReportsComponent } from './list-mis-reports.component';

describe('ListMisReportsComponent', () => {
  let component: ListMisReportsComponent;
  let fixture: ComponentFixture<ListMisReportsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ListMisReportsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ListMisReportsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
