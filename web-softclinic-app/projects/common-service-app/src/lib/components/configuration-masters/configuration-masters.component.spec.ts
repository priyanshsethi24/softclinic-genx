import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ConfigurationMastersComponent } from './configuration-masters.component';

describe('ConfigurationMastersComponent', () => {
  let component: ConfigurationMastersComponent;
  let fixture: ComponentFixture<ConfigurationMastersComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ConfigurationMastersComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ConfigurationMastersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
