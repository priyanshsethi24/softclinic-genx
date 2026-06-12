import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RequisitionsDetailComponent } from './requisitions-detail.component';

describe('RequisitionsDetailComponent', () => {
  let component: RequisitionsDetailComponent;
  let fixture: ComponentFixture<RequisitionsDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RequisitionsDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RequisitionsDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
