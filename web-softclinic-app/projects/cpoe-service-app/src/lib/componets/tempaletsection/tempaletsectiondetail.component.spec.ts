import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TempaletsectiondetailComponent } from './tempaletsectiondetail.component';

describe('TempaletsectiondetailComponent', () => {
  let component: TempaletsectiondetailComponent;
  let fixture: ComponentFixture<TempaletsectiondetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TempaletsectiondetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TempaletsectiondetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
