import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReasonsAddmissionRequestDetailComponent } from './reasons-addmission-request-detail.component';

describe('ReasonsAddmissionRequestDetailComponent', () => {
  let component: ReasonsAddmissionRequestDetailComponent;
  let fixture: ComponentFixture<ReasonsAddmissionRequestDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ReasonsAddmissionRequestDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ReasonsAddmissionRequestDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
