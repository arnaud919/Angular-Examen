package com.hb.cda.springorm.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.hb.cda.springorm.entity.Comment;
@Repository
public interface CommentRepository extends JpaRepository<Comment, Integer> {

}
