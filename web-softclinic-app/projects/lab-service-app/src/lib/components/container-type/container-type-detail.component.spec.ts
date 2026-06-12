import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ContainerTypeDetailComponent } from './container-type-detail.component';

describe('ContainerTypeDetailComponent', () => {
  let component: ContainerTypeDetailComponent;
  let fixture: ComponentFixture<ContainerTypeDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ContainerTypeDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ContainerTypeDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
