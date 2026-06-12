import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GRNAmounttDetailsComponent } from './grnamountt-details.component';

describe('GRNAmounttDetailsComponent', () => {
  let component: GRNAmounttDetailsComponent;
  let fixture: ComponentFixture<GRNAmounttDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ GRNAmounttDetailsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(GRNAmounttDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
