import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IpopreceiptsdatilsComponent } from './ipopreceiptsdatils.component';

describe('IpopreceiptsdatilsComponent', () => {
  let component: IpopreceiptsdatilsComponent;
  let fixture: ComponentFixture<IpopreceiptsdatilsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ IpopreceiptsdatilsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(IpopreceiptsdatilsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
