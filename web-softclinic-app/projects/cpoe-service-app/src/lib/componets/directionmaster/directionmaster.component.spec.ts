import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DirectionmasterComponent } from './directionmaster.component';

describe('DirectionmasterComponent', () => {
  let component: DirectionmasterComponent;
  let fixture: ComponentFixture<DirectionmasterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DirectionmasterComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DirectionmasterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
