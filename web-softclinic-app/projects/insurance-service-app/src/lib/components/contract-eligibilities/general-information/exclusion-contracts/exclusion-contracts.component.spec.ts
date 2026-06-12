import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExclusionContractsComponent } from './exclusion-contracts.component';

describe('ExclusionContractsComponent', () => {
  let component: ExclusionContractsComponent;
  let fixture: ComponentFixture<ExclusionContractsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ExclusionContractsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ExclusionContractsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
