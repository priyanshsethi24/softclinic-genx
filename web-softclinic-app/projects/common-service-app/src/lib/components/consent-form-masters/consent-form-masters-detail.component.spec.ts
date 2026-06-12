import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ConsentFormMastersDetailComponent } from './consent-form-masters-detail.component';

describe('ConsentFormMastersDetailComponent', () => {
  let component: ConsentFormMastersDetailComponent;
  let fixture: ComponentFixture<ConsentFormMastersDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ConsentFormMastersDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ConsentFormMastersDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
