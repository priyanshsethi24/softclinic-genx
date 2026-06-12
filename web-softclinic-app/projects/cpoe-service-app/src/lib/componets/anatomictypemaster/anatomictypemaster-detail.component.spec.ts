import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AnatomictypemasterDetailComponent } from './anatomictypemaster-detail.component';

describe('AnatomictypemasterDetailComponent', () => {
  let component: AnatomictypemasterDetailComponent;
  let fixture: ComponentFixture<AnatomictypemasterDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AnatomictypemasterDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AnatomictypemasterDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
