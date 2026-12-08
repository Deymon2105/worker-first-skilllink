package com.skilllink.backend.repositories;

import com.skilllink.backend.models.entities.Region;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RegionRepository extends JpaRepository<Region, Long> {

    List<Region> findAllByOrderByNombreAsc();
}
