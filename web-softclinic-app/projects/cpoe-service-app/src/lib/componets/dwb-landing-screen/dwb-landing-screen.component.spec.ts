import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DwbLandingScreenComponent } from './dwb-landing-screen.component';

describe('DwbLandingScreenComponent', () => {
  let component: DwbLandingScreenComponent;
  let fixture: ComponentFixture<DwbLandingScreenComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DwbLandingScreenComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DwbLandingScreenComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
