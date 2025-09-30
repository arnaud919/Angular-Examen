import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PostPicture } from './post-picture';

describe('PostPicture', () => {
  let component: PostPicture;
  let fixture: ComponentFixture<PostPicture>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PostPicture]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PostPicture);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
