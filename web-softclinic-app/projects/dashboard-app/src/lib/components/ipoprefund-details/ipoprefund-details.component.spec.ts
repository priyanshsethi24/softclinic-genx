import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IpoprefundDetailsComponent } from './ipoprefund-details.component';

describe('IpoprefundDetailsComponent', () => {
  let component: IpoprefundDetailsComponent;
  let fixture: ComponentFixture<IpoprefundDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ IpoprefundDetailsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(IpoprefundDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
