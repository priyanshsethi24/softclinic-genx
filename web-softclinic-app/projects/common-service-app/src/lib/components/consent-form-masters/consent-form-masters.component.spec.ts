import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ConsentFormMastersComponent } from './consent-form-masters.component';

describe('ConsentFormMastersComponent', () => {
  let component: ConsentFormMastersComponent;
  let fixture: ComponentFixture<ConsentFormMastersComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ConsentFormMastersComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ConsentFormMastersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
