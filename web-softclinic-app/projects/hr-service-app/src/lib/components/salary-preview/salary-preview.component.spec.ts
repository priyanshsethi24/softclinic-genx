import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalaryPreviewComponent } from './salary-preview.component';

describe('SalaryPreviewComponent', () => {
  let component: SalaryPreviewComponent;
  let fixture: ComponentFixture<SalaryPreviewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SalaryPreviewComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SalaryPreviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
