import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CountrysDetailComponent } from './countrys-detail.component';

describe('CountrysDetailComponent', () => {
  let component: CountrysDetailComponent;
  let fixture: ComponentFixture<CountrysDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CountrysDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CountrysDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
