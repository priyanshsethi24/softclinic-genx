import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DynamicPortletViewModalComponent } from './dynamic-portlet-view-modal.component';

describe('DynamicPortletViewModalComponent', () => {
  let component: DynamicPortletViewModalComponent;
  let fixture: ComponentFixture<DynamicPortletViewModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DynamicPortletViewModalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DynamicPortletViewModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
