import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QualifiersPopupComponent } from './qualifiers-popup.component';

describe('QualifiersPopupComponent', () => {
  let component: QualifiersPopupComponent;
  let fixture: ComponentFixture<QualifiersPopupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ QualifiersPopupComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(QualifiersPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
