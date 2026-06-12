import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AppoimentReferalDetailsComponent } from './appoiment-referal-details.component';

describe('AppoimentReferalDetailsComponent', () => {
  let component: AppoimentReferalDetailsComponent;
  let fixture: ComponentFixture<AppoimentReferalDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AppoimentReferalDetailsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AppoimentReferalDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
