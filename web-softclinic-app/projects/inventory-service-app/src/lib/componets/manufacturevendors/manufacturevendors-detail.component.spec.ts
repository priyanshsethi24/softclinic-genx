import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ManufacturevendorsDetailComponent } from './manufacturevendors-detail.component';

describe('ManufacturevendorsDetailComponent', () => {
  let component: ManufacturevendorsDetailComponent;
  let fixture: ComponentFixture<ManufacturevendorsDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ManufacturevendorsDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ManufacturevendorsDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
