import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ContractClassDetailsComponent } from './contract-class-details.component';

describe('ContractClassDetailsComponent', () => {
  let component: ContractClassDetailsComponent;
  let fixture: ComponentFixture<ContractClassDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ContractClassDetailsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ContractClassDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
