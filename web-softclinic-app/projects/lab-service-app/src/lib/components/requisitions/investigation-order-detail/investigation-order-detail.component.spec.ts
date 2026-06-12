import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InvestigationOrderDetailComponent } from './investigation-order-detail.component';

describe('InvestigationOrderDetailComponent', () => {
  let component: InvestigationOrderDetailComponent;
  let fixture: ComponentFixture<InvestigationOrderDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ InvestigationOrderDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(InvestigationOrderDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
