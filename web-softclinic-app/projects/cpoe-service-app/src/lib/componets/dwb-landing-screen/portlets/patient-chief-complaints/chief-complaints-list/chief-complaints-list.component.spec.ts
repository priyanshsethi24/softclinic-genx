import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ChiefComplaintsListComponent } from './chief-complaints-list.component';

describe('ChiefComplaintsListComponent', () => {
  let component: ChiefComplaintsListComponent;
  let fixture: ComponentFixture<ChiefComplaintsListComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ChiefComplaintsListComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ChiefComplaintsListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
