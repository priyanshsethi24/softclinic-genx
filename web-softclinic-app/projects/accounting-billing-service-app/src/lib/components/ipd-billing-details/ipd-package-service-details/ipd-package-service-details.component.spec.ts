import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IpdPackageServiceDetailsComponent } from './ipd-package-service-details.component';

describe('IpdPackageServiceDetailsComponent', () => {
  let component: IpdPackageServiceDetailsComponent;
  let fixture: ComponentFixture<IpdPackageServiceDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ IpdPackageServiceDetailsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(IpdPackageServiceDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
