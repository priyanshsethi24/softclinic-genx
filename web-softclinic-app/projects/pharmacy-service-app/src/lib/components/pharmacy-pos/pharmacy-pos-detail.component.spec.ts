import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PharmacyPosDetailComponent } from './pharmacy-pos-detail.component';

describe('PharmacyPosDetailComponent', () => {
  let component: PharmacyPosDetailComponent;
  let fixture: ComponentFixture<PharmacyPosDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PharmacyPosDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PharmacyPosDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
