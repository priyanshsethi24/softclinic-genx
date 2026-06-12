import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ConfigurationMastersDetailComponent } from './configuration-masters-detail.component';

describe('ConfigurationMastersDetailComponent', () => {
  let component: ConfigurationMastersDetailComponent;
  let fixture: ComponentFixture<ConfigurationMastersDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ConfigurationMastersDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ConfigurationMastersDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
