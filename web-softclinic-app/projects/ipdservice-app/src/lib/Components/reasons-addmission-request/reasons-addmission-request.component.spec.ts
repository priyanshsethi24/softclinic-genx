import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReasonsAddmissionRequestComponent } from './reasons-addmission-request.component';

describe('ReasonsAddmissionRequestComponent', () => {
  let component: ReasonsAddmissionRequestComponent;
  let fixture: ComponentFixture<ReasonsAddmissionRequestComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ReasonsAddmissionRequestComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ReasonsAddmissionRequestComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
