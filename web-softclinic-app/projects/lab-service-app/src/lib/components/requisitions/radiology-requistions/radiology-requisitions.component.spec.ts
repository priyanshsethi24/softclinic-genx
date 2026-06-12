import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RadiologyRequistionsComponent } from './radiology-requisitions.component';

describe('RadiologyRequistionsComponent', () => {
  let component: RadiologyRequistionsComponent;
  let fixture: ComponentFixture<RadiologyRequistionsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RadiologyRequistionsComponent]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RadiologyRequistionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
