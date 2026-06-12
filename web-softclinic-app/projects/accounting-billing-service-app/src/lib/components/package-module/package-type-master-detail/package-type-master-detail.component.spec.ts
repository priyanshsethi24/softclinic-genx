import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PackageTypeMasterDetailComponent } from './package-type-master-detail.component';

describe('PackageTypeMasterDetailComponent', () => {
  let component: PackageTypeMasterDetailComponent;
  let fixture: ComponentFixture<PackageTypeMasterDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PackageTypeMasterDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PackageTypeMasterDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
