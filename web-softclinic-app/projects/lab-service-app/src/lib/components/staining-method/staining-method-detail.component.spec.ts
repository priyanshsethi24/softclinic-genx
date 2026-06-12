import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { StainingMethodDetailComponent } from './staining-method-detail.component';

describe('StainingMethodDetailComponent', () => {
  let component: StainingMethodDetailComponent;
  let fixture: ComponentFixture<StainingMethodDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ StainingMethodDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(StainingMethodDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
