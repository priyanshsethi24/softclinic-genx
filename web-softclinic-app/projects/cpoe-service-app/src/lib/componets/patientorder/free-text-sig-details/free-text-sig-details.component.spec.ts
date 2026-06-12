import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FreeTextSigDetailsComponent } from './free-text-sig-details.component';

describe('FreeTextSigDetailsComponent', () => {
  let component: FreeTextSigDetailsComponent;
  let fixture: ComponentFixture<FreeTextSigDetailsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FreeTextSigDetailsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FreeTextSigDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
