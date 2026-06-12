import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ContractClassComponent } from './contract-class.component';

describe('ContractClassComponent', () => {
  let component: ContractClassComponent;
  let fixture: ComponentFixture<ContractClassComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ContractClassComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ContractClassComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
