import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IpbillcountdetailsComponent } from './ipbillcountdetails.component';

describe('IpbillcountdetailsComponent', () => {
  let component: IpbillcountdetailsComponent;
  let fixture: ComponentFixture<IpbillcountdetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ IpbillcountdetailsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(IpbillcountdetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
