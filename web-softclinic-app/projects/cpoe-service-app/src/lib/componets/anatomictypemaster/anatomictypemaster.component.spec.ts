import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AnatomictypemasterComponent } from './anatomictypemaster.component';

describe('AnatomictypemasterComponent', () => {
  let component: AnatomictypemasterComponent;
  let fixture: ComponentFixture<AnatomictypemasterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AnatomictypemasterComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AnatomictypemasterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
