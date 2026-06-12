import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { BiopsytypemasterComponent } from './biopsytypemaster.component';

describe('BiopsytypemasterComponent', () => {
  let component: BiopsytypemasterComponent;
  let fixture: ComponentFixture<BiopsytypemasterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ BiopsytypemasterComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BiopsytypemasterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
