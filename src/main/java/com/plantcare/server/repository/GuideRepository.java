package com.plantcare.server.repository;

import com.plantcare.server.entity.GuideArticle;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface GuideRepository extends JpaRepository<GuideArticle, String> {

    // Mới nhất trước; cùng ngày thì theo id để thứ tự ổn định.
    List<GuideArticle> findAllByOrderByPublishedAtDescIdAsc();
}
