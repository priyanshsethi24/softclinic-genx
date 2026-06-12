import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BedspecificationComponent } from './bedspecification.component';

describe('BedspecificationComponent', () => {
  let component: BedspecificationComponent;
  let fixture: ComponentFixture<BedspecificationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BedspecificationComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BedspecificationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
