import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DirectionmasterDetailComponent } from './directionmaster-detail.component';

describe('DirectionmasterDetailComponent', () => {
  let component: DirectionmasterDetailComponent;
  let fixture: ComponentFixture<DirectionmasterDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DirectionmasterDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DirectionmasterDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
