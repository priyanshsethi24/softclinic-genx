import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DrugclasssComponent } from './drugclasss.component';

describe('DrugclasssComponent', () => {
  let component: DrugclasssComponent;
  let fixture: ComponentFixture<DrugclasssComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DrugclasssComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DrugclasssComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
