import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MappingContractServiceComponent } from './mapping-contract-service.component';

describe('MappingContractServiceComponent', () => {
  let component: MappingContractServiceComponent;
  let fixture: ComponentFixture<MappingContractServiceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MappingContractServiceComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MappingContractServiceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
