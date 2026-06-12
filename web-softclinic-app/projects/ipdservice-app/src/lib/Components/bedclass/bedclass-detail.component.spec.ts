import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BedclassDetailComponent } from './bedclass-detail.component';

describe('BedclassDetailComponent', () => {
  let component: BedclassDetailComponent;
  let fixture: ComponentFixture<BedclassDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BedclassDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BedclassDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
