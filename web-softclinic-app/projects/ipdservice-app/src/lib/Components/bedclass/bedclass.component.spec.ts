import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BedclassComponent } from './bedclass.component';

describe('BedclassComponent', () => {
  let component: BedclassComponent;
  let fixture: ComponentFixture<BedclassComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BedclassComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BedclassComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
