import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { BiopsytypemasterDetailComponent } from './biopsytypemaster-detail.component';

describe('BiopsytypemasterDetailComponent', () => {
  let component: BiopsytypemasterDetailComponent;
  let fixture: ComponentFixture<BiopsytypemasterDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ BiopsytypemasterDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BiopsytypemasterDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
