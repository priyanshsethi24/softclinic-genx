import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SectionMasterDetailComponent } from './section-master-detail.component';

describe('SectionMasterDetailComponent', () => {
  let component: SectionMasterDetailComponent;
  let fixture: ComponentFixture<SectionMasterDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SectionMasterDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SectionMasterDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
