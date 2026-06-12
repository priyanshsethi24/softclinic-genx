import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AdditiveFixativeDetailComponent } from './additive-fixative-detail.component';

describe('AdditiveFixativeDetailComponent', () => {
  let component: AdditiveFixativeDetailComponent;
  let fixture: ComponentFixture<AdditiveFixativeDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AdditiveFixativeDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AdditiveFixativeDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
