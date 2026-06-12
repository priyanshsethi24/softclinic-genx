import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PatregiComponent } from './patregi.component';

describe('PatregiComponent', () => {
  let component: PatregiComponent;
  let fixture: ComponentFixture<PatregiComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PatregiComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PatregiComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
