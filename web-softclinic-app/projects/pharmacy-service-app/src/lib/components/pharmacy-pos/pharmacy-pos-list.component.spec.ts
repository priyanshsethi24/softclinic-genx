import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PharmacyPosListComponent } from './pharmacy-pos-list.component';

describe('PharmacyPosListComponent', () => {
  let component: PharmacyPosListComponent;
  let fixture: ComponentFixture<PharmacyPosListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PharmacyPosListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PharmacyPosListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
