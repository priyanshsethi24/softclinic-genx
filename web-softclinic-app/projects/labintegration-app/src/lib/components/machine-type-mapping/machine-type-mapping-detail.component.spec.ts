import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MachineTypeMappingDetailComponent } from './machine-type-mapping-detail.component';

describe('MachineTypeMappingDetailComponent', () => {
  let component: MachineTypeMappingDetailComponent;
  let fixture: ComponentFixture<MachineTypeMappingDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MachineTypeMappingDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MachineTypeMappingDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
