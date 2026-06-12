import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CenterUserDetailsComponent } from './center-user-details.component';

describe('CenterUserDetailsComponent', () => {
  let component: CenterUserDetailsComponent;
  let fixture: ComponentFixture<CenterUserDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CenterUserDetailsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CenterUserDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
