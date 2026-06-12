import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ManufacturevendorsComponent } from './manufacturevendors.component';

describe('ManufacturevendorsComponent', () => {
  let component: ManufacturevendorsComponent;
  let fixture: ComponentFixture<ManufacturevendorsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ManufacturevendorsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ManufacturevendorsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
