package com.campus.reservation.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.campus.reservation.exception.ResourceNotFoundException;
import com.campus.reservation.model.Equipment;
import com.campus.reservation.repository.EquipmentRepository;

@Service
public class EquipmentService {

    private final EquipmentRepository equipmentRepository;

    public EquipmentService(EquipmentRepository equipmentRepository) {
        this.equipmentRepository = equipmentRepository;
    }

    public List<Equipment> getAll() {
        return equipmentRepository.findAll();
    }

    public Equipment getById(Long id) {
        return equipmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Equipment", "id", id));
    }

    @Transactional
    public Equipment create(Equipment equipment) {
        return equipmentRepository.save(equipment);
    }

    @Transactional
    public Equipment update(Long id, Equipment updated) {
        Equipment equipment = getById(id);
        equipment.setName(updated.getName());
        equipment.setDescription(updated.getDescription());
        return equipmentRepository.save(equipment);
    }

    @Transactional
    public void delete(Long id) {
        Equipment equipment = getById(id);
        equipmentRepository.delete(equipment);
    }
}
