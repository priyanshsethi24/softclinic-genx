import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VideoConsultationSettingComponent } from './video-consultation-setting.component';

describe('VideoConsultationSettingComponent', () => {
  let component: VideoConsultationSettingComponent;
  let fixture: ComponentFixture<VideoConsultationSettingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ VideoConsultationSettingComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(VideoConsultationSettingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
