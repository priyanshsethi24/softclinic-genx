import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ResultCertificationComponent } from './result-certification.component';

describe('ResultCertificationComponent', () => {
  let component: ResultCertificationComponent;
  let fixture: ComponentFixture<ResultCertificationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ResultCertificationComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ResultCertificationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
