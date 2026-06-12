import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddRefractionCorrectionComponent } from './add-refraction-correction.component';

describe('AddRefractionCorrectionComponent', () => {
  let component: AddRefractionCorrectionComponent;
  let fixture: ComponentFixture<AddRefractionCorrectionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AddRefractionCorrectionComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AddRefractionCorrectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
