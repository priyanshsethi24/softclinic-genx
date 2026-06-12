import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChiefcomplaintComponent } from './chiefcomplaint.component';

describe('ChiefcomplaintComponent', () => {
  let component: ChiefcomplaintComponent;
  let fixture: ComponentFixture<ChiefcomplaintComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ChiefcomplaintComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ChiefcomplaintComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
