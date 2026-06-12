import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VideoConsultationSettingDetailComponent } from './video-consultation-setting-detail.component';

describe('VideoConsultationSettingDetailComponent', () => {
  let component: VideoConsultationSettingDetailComponent;
  let fixture: ComponentFixture<VideoConsultationSettingDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ VideoConsultationSettingDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(VideoConsultationSettingDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
