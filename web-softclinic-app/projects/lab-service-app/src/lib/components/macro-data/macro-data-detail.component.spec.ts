import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { MacroDataDetailComponent } from './macro-data-detail.component';

describe('MacroDataDetailComponent', () => {
  let component: MacroDataDetailComponent;
  let fixture: ComponentFixture<MacroDataDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ MacroDataDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MacroDataDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
