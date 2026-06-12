import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PreviousAuthorizationDetailsComponent } from './previous-authorization-details.component';

describe('PreviousAuthorizationDetailsComponent', () => {
  let component: PreviousAuthorizationDetailsComponent;
  let fixture: ComponentFixture<PreviousAuthorizationDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PreviousAuthorizationDetailsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PreviousAuthorizationDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
