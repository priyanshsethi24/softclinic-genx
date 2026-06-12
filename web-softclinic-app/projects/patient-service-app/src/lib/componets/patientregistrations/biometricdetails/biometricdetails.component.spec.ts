import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { BiometricdetailsComponent } from './biometricdetails.component';

describe('BiometricdetailsComponent', () => {
  let component: BiometricdetailsComponent;
  let fixture: ComponentFixture<BiometricdetailsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ BiometricdetailsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BiometricdetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
