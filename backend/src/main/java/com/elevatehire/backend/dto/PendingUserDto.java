package com.elevatehire.backend.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import com.elevatehire.backend.entities.Role;

@Data
@NoArgsConstructor
public class PendingUserDto {
    private Long id;
    private String email;
    private Role role;
    private String name;
    
    // Common fields
    private String phone;
    private String aadhaar;
    private String skills;
    private Integer experience;
    private String previousWorkplaces;
    private String resumePath;
    private String linkedinUrl;
    
    // Candidate specific
    private String dob;
    private String gender;
    private String highestQualification;
    private String otherEducation;
    
    // Interviewer specific
    private String interviewerId;
    private String currentOrganization;
    
    // Organization specific
    private String address;
    private String industryType;
    private String website;
    private String contactPerson;
    private String contactPhone;

    public PendingUserDto(Long id, String email, Role role, String name) {
        this.id = id;
        this.email = email;
        this.role = role;
        this.name = name;
    }
}
