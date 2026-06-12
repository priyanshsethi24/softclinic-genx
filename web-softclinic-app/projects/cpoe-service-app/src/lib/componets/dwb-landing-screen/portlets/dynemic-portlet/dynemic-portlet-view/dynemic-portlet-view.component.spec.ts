import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DynemicPortletViewComponent } from './DynemicPortletViewComponent';

describe('DynemicPortletViewComponent', () => {
  let component: DynemicPortletViewComponent;
  let fixture: ComponentFixture<DynemicPortletViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DynemicPortletViewComponent]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DynemicPortletViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
