import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { QusetiontemplateListComponent } from './qusetiontemplate-list.component';

describe('QusetiontemplateListComponent', () => {
  let component: QusetiontemplateListComponent;
  let fixture: ComponentFixture<QusetiontemplateListComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ QusetiontemplateListComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(QusetiontemplateListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
