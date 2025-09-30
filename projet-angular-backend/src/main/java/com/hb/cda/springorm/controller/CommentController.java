package com.hb.cda.springorm.controller;

import java.time.LocalDateTime;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.hb.cda.springorm.dto.CommentCreateRequest;
import com.hb.cda.springorm.entity.Comment;
import com.hb.cda.springorm.entity.Picture;
import com.hb.cda.springorm.entity.User;
import com.hb.cda.springorm.repository.CommentRepository;
import com.hb.cda.springorm.repository.PictureRepository;
import com.hb.cda.springorm.repository.UserRepository;

import jakarta.transaction.Transactional;
import jakarta.validation.Valid;

@RequestMapping("/api/comment")
@RestController
public class CommentController {

  private final CommentRepository commentRepo;
  private final PictureRepository pictureRepo;
  private final UserRepository userRepo;

  public CommentController(CommentRepository c, PictureRepository p, UserRepository u) {
    this.commentRepo = c; this.pictureRepo = p; this.userRepo = u;
  }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  @org.springframework.transaction.annotation.Transactional
  public Comment add(@RequestBody @jakarta.validation.Valid CommentCreateRequest req,
                     @org.springframework.security.core.annotation.AuthenticationPrincipal(expression = "username") String email) {

    System.out.println(">>> POST /api/comment called pictureId=" + req.getPictureId() + ", by=" + email);

    User author = userRepo.findByEmail(email)
        .orElseThrow(() -> new org.springframework.web.server.ResponseStatusException(HttpStatus.UNAUTHORIZED));

    Picture picture = pictureRepo.findById(req.getPictureId())
        .orElseThrow(() -> new org.springframework.web.server.ResponseStatusException(HttpStatus.NOT_FOUND, "Picture not found"));

    Comment c = new Comment();
    c.setContent(req.getContent());
    c.setCreatedAt(java.time.LocalDateTime.now());
    c.setAuthor(author);
    c.setPicture(picture);

    Comment saved = commentRepo.saveAndFlush(c);
    System.out.println(">>> INSERTED comment id=" + saved.getId());
    return saved;
  }
}
