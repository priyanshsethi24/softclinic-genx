import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClassMasterDetailComponent } from './class-master-detail.component';

describe('ClassMasterDetailComponent', () => {
  let component: ClassMasterDetailComponent;
  let fixture: ComponentFixture<ClassMasterDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ClassMasterDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ClassMasterDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
