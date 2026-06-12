import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StandardTariffsComponent } from './standard-tariffs.component';

describe('StandardTariffsComponent', () => {
  let component: StandardTariffsComponent;
  let fixture: ComponentFixture<StandardTariffsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ StandardTariffsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(StandardTariffsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
