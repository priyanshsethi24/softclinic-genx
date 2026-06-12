import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PackageTypeMasterComponent } from './package-type-master.component';

describe('PackageTypeMasterComponent', () => {
  let component: PackageTypeMasterComponent;
  let fixture: ComponentFixture<PackageTypeMasterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PackageTypeMasterComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PackageTypeMasterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
