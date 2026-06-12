import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DeathdetailsComponent } from './deathdetails.component';

describe('DeathdetailsComponent', () => {
  let component: DeathdetailsComponent;
  let fixture: ComponentFixture<DeathdetailsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DeathdetailsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DeathdetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
