import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DynemicPortletComponent } from './dynemic-portlet.component';

describe('DynemicPortletComponent', () => {
  let component: DynemicPortletComponent;
  let fixture: ComponentFixture<DynemicPortletComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DynemicPortletComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DynemicPortletComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
