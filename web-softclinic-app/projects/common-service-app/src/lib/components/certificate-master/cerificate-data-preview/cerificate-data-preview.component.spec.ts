import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CerificateDataPreviewComponent } from './cerificate-data-preview.component';

describe('CerificateDataPreviewComponent', () => {
  let component: CerificateDataPreviewComponent;
  let fixture: ComponentFixture<CerificateDataPreviewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CerificateDataPreviewComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CerificateDataPreviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
