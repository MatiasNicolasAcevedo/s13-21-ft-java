package org.nocountry.walam.main.model.repository;

import org.nocountry.walam.main.model.entity.Project;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProjectRepository extends JpaRepository<Project, Integer> {
    List<Project> findAllByOrderById();

    Optional<Project> findBySlug(String slug);
}
