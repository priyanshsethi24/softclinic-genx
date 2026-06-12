import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { TemplateSettingDetailComponent } from './template-setting-detail.component';

describe('TemplateSettingDetailComponent', () => {
  let component: TemplateSettingDetailComponent;
  let fixture: ComponentFixture<TemplateSettingDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [TemplateSettingDetailComponent]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TemplateSettingDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
