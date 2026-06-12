import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { OpdServiceAppComponent } from './opd-service-app.component';

describe('OpdServiceAppComponent', () => {
  let component: OpdServiceAppComponent;
  let fixture: ComponentFixture<OpdServiceAppComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ OpdServiceAppComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(OpdServiceAppComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
