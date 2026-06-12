import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MainreportviewerComponent } from './mainreportviewer.component';

describe('MainreportviewerComponent', () => {
  let component: MainreportviewerComponent;
  let fixture: ComponentFixture<MainreportviewerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MainreportviewerComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MainreportviewerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
