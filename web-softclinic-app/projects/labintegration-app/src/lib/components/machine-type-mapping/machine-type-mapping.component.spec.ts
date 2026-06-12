import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MachineTypeMappingComponent } from './machine-type-mapping.component';

describe('MachineTypeMappingComponent', () => {
  let component: MachineTypeMappingComponent;
  let fixture: ComponentFixture<MachineTypeMappingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MachineTypeMappingComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MachineTypeMappingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
