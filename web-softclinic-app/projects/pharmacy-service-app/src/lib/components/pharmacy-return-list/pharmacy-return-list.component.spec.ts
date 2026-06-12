import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PharmacyReturnListComponent } from './pharmacy-return-list.component';

describe('PharmacyReturnListComponent', () => {
  let component: PharmacyReturnListComponent;
  let fixture: ComponentFixture<PharmacyReturnListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PharmacyReturnListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PharmacyReturnListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
