import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ChiefComplaintsDetailComponent } from './chief-complaints-detail.component';

describe('ChiefComplaintsDetailComponent', () => {
  let component: ChiefComplaintsDetailComponent;
  let fixture: ComponentFixture<ChiefComplaintsDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ChiefComplaintsDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ChiefComplaintsDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
