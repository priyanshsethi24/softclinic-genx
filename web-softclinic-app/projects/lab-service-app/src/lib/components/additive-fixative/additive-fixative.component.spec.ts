import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AdditiveFixativeComponent } from './additive-fixative.component';

describe('AdditiveFixativeComponent', () => {
  let component: AdditiveFixativeComponent;
  let fixture: ComponentFixture<AdditiveFixativeComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AdditiveFixativeComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AdditiveFixativeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
