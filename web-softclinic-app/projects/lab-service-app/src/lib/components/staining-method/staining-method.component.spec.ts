import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { StainingMethodComponent } from './staining-method.component';

describe('StainingMethodComponent', () => {
  let component: StainingMethodComponent;
  let fixture: ComponentFixture<StainingMethodComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ StainingMethodComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(StainingMethodComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
