import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IpunsettledComponent } from './ipunsettled.component';

describe('IpunsettledComponent', () => {
  let component: IpunsettledComponent;
  let fixture: ComponentFixture<IpunsettledComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ IpunsettledComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(IpunsettledComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
