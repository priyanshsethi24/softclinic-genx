import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MedicineOrderTemplateComponent } from './medicine-order-template.component';

describe('MedicineOrderTemplateComponent', () => {
  let component: MedicineOrderTemplateComponent;
  let fixture: ComponentFixture<MedicineOrderTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MedicineOrderTemplateComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MedicineOrderTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
