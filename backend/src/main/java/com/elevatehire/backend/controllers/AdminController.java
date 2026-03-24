package com.elevatehire.backend.controllers;

import com.elevatehire.backend.dto.MessageResponse;
import com.elevatehire.backend.dto.PendingUserDto;
import com.elevatehire.backend.entities.User;
import com.elevatehire.backend.repositories.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.stream.Collectors;
import org.springframework.transaction.annotation.Transactional;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "http://localhost:4200")
@Transactional
public class AdminController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CandidateRepository candidateRepository;

    @Autowired
    private InterviewerRepository interviewerRepository;

    @Autowired
    private OrganizationRepository organizationRepository;

    @GetMapping("/pending-users")
    public ResponseEntity<List<PendingUserDto>> getPendingUsers() {
        System.out.println("Fetching pending users...");
        List<User> pendingUsers = userRepository.findByIsApprovedFalse();
        System.out.println("Found " + pendingUsers.size() + " pending users.");
        List<PendingUserDto> dtoList = pendingUsers.stream().map(u -> {
            PendingUserDto dto = new PendingUserDto(u.getId(), u.getEmail(), u.getRole(), "Unknown");
            try {
                if (u.getRole().name().equals("CANDIDATE")) {
                    candidateRepository.findById(u.getId()).ifPresent(c -> {
                        dto.setName(c.getName());
                        dto.setPhone(c.getPhone());
                        dto.setAadhaar(c.getAadhaar());
                        dto.setDob(c.getDob());
                        dto.setGender(c.getGender());
                        dto.setHighestQualification(c.getHighestQualification());
                        dto.setOtherEducation(c.getOtherEducation());
                        dto.setSkills(c.getSkills());
                        dto.setExperience(c.getExperience());
                        dto.setPreviousWorkplaces(c.getPreviousWorkplaces());
                        dto.setResumePath(c.getResumePath());
                    });
                } else if (u.getRole().name().equals("INTERVIEWER")) {
                    interviewerRepository.findById(u.getId()).ifPresent(i -> {
                        dto.setName(i.getName());
                        dto.setPhone(i.getPhone());
                        dto.setAadhaar(i.getAadhaar());
                        dto.setInterviewerId(i.getInterviewerId());
                        dto.setSkills(i.getSkills());
                        dto.setExperience(i.getExperience());
                        dto.setCurrentOrganization(i.getCurrentOrganization());
                        dto.setPreviousWorkplaces(i.getPreviousWorkplaces());
                        dto.setResumePath(i.getResumePath());
                    });
                } else if (u.getRole().name().equals("ORG")) {
                    organizationRepository.findById(u.getId()).ifPresent(o -> {
                        dto.setName(o.getName());
                        dto.setAddress(o.getAddress());
                        dto.setIndustryType(o.getIndustryType());
                        dto.setWebsite(o.getWebsite());
                        dto.setContactPerson(o.getContactPerson());
                        dto.setContactPhone(o.getContactPhone());
                        dto.setPhone(o.getContactPhone());
                    });
                }
            } catch(Exception e) {
                System.out.println("Error mapping user info: " + e.getMessage());
            }
            return dto;
        }).collect(Collectors.toList());
        
        return ResponseEntity.ok(dtoList);
    }

    @PostMapping("/approve-user/{userId}")
    public ResponseEntity<?> approveUser(@PathVariable("userId") Long userId) {
        System.out.println("Approving user with ID: " + userId);
        return userRepository.findById(userId).map(user -> {
            System.out.println("User found: " + user.getEmail());
            user.setIsApproved(true);
            userRepository.save(user);
            System.out.println("User approved successfully in DB.");
            return ResponseEntity.ok(new MessageResponse("User approved successfully"));
        }).orElseGet(() -> {
            System.out.println("User not found for approval: " + userId);
            return ResponseEntity.notFound().build();
        });
    }

    @DeleteMapping("/reject-user/{userId}")
    public ResponseEntity<?> rejectUser(@PathVariable("userId") Long userId) {
        System.out.println("Rejecting user with ID: " + userId);
        return userRepository.findById(userId).map(user -> {
            System.out.println("User found for rejection: " + user.getEmail());
            // Repositories should have cascading or manual delete
            if (user.getRole().name().equals("CANDIDATE")) candidateRepository.deleteById(userId);
            else if (user.getRole().name().equals("INTERVIEWER")) interviewerRepository.deleteById(userId);
            else if (user.getRole().name().equals("ORG")) organizationRepository.deleteById(userId);
            
            userRepository.delete(user);
            System.out.println("User rejected and deleted successfully.");
            return ResponseEntity.ok(new MessageResponse("User rejected and deleted successfully"));
        }).orElseGet(() -> {
            System.out.println("User not found for rejection: " + userId);
            return ResponseEntity.notFound().build();
        });
    }

    @GetMapping("/resume/{userId}")
    public ResponseEntity<Resource> getResume(@PathVariable("userId") Long userId) {
        try {
            String pathStr = null;
            User u = userRepository.findById(userId).orElseThrow();
            if (u.getRole().name().equals("CANDIDATE")) {
                pathStr = candidateRepository.findById(userId).map(c -> c.getResumePath()).orElse(null);
            } else if (u.getRole().name().equals("INTERVIEWER")) {
                pathStr = interviewerRepository.findById(userId).map(i -> i.getResumePath()).orElse(null);
            }

            if (pathStr == null) return ResponseEntity.notFound().build();

            Path path = Paths.get(pathStr);
            Resource resource = new UrlResource(path.toUri());

            if (resource.exists() || resource.isReadable()) {
                String contentType = "application/octet-stream";
                if (pathStr.toLowerCase().endsWith(".pdf")) contentType = "application/pdf";
                else if (pathStr.toLowerCase().endsWith(".doc") || pathStr.toLowerCase().endsWith(".docx")) contentType = "application/msword";

                return ResponseEntity.ok()
                        .contentType(MediaType.parseMediaType(contentType))
                        .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + resource.getFilename() + "\"")
                        .body(resource);
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }
}
