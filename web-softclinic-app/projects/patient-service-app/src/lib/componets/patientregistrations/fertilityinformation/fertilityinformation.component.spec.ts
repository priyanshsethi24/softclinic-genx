import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FertilityinformationComponent } from './fertilityinformation.component';

describe('FertilityinformationComponent', () => {
  let component: FertilityinformationComponent;
  let fixture: ComponentFixture<FertilityinformationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FertilityinformationComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FertilityinformationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
