import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CsvimportComponent } from './csvimport.component';

describe('CsvimportComponent', () => {
  let component: CsvimportComponent;
  let fixture: ComponentFixture<CsvimportComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CsvimportComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CsvimportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
