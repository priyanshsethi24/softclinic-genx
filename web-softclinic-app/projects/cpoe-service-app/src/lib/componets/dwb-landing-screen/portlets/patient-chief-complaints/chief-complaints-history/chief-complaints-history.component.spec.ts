import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ChiefComplaintsHistoryComponent } from './chief-complaints-history.component';

describe('ChiefComplaintsHistoryComponent', () => {
  let component: ChiefComplaintsHistoryComponent;
  let fixture: ComponentFixture<ChiefComplaintsHistoryComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ChiefComplaintsHistoryComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ChiefComplaintsHistoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
