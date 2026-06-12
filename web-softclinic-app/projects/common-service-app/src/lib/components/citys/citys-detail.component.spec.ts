import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CitysDetailComponent } from './citys-detail.component';

describe('CitysDetailComponent', () => {
  let component: CitysDetailComponent;
  let fixture: ComponentFixture<CitysDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CitysDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CitysDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
