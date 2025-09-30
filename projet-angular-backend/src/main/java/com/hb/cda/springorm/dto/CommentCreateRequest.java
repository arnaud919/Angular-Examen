package com.hb.cda.springorm.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public final class CommentCreateRequest {
  @NotNull
  private Integer pictureId;

  @NotBlank
  private String content;

  public Integer getPictureId() { return pictureId; }
  public void setPictureId(Integer pictureId) { this.pictureId = pictureId; }

  public String getContent() { return content; }
  public void setContent(String content) { this.content = content; }
}
