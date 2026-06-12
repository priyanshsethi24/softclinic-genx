import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdmissionMLCDetailsComponent } from './admission-mlc-details.component';

describe('AdmissionMLCDetailsComponent', () => {
  let component: AdmissionMLCDetailsComponent;
  let fixture: ComponentFixture<AdmissionMLCDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdmissionMLCDetailsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AdmissionMLCDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
