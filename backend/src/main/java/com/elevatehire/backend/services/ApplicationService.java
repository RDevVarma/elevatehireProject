package com.elevatehire.backend.services;

import com.elevatehire.backend.entities.*;
import com.elevatehire.backend.repositories.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
public class ApplicationService {

    @Autowired
    private ApplicationRepository applicationRepository;

    @Autowired
    private JobRepository jobRepository;

    @Autowired
    private CandidateRepository candidateRepository;

    @Transactional
    public Application applyForJob(Long candidateId, Long jobId) {
        if (applicationRepository.existsByJobIdAndCandidateUserId(jobId, candidateId)) {
            throw new RuntimeException("Candidate has already applied for this job");
        }

        Candidate candidate = candidateRepository.findById(candidateId)
                .orElseThrow(() -> new RuntimeException("Candidate not found"));
        
        if (!Boolean.TRUE.equals(candidate.getUser().getIsApproved())) {
            throw new RuntimeException("Your profile must be approved by an Admin before you can apply for jobs");
        }

        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found"));

        Application application = new Application();
        application.setCandidate(candidate);
        application.setJob(job);
        
        application = applicationRepository.save(application);
        distributeCandidatesForJob(jobId);
        return application;
    }

    public List<Application> getCandidateApplications(Long candidateId) {
        return applicationRepository.findByCandidateUserId(candidateId);
    }

    public List<Application> getJobApplications(Long jobId) {
        return applicationRepository.findByJobId(jobId);
    }

    public List<Application> getInterviewerAssignedApplications(Long interviewerId) {
        return applicationRepository.findByAssignedInterviewerUserId(interviewerId);
    }

    @Transactional
    public void updateApplicationStatus(Long applicationId, ApplicationStatus status) {
        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new RuntimeException("Application not found"));
        application.setStatus(status);
        applicationRepository.save(application);
    }

    @Transactional
    public void distributeCandidatesForJob(Long jobId) {
        Job job = jobRepository.findById(jobId).orElseThrow(() -> new RuntimeException("Job not found"));
        if (job.getAssignedInterviewers().isEmpty()) {
            return; // No interviewers to distribute to yet
        }

        List<Application> distributableApps = applicationRepository.findByJobId(jobId).stream()
                .filter(a -> a.getStatus() == ApplicationStatus.APPLIED)
                .toList();

        List<Interviewer> interviewers = new ArrayList<>(job.getAssignedInterviewers());
        int interviewerCount = interviewers.size();

        for (int i = 0; i < distributableApps.size(); i++) {
            Application app = distributableApps.get(i);
            Interviewer assigned = interviewers.get(i % interviewerCount);
            app.setAssignedInterviewer(assigned);
            applicationRepository.save(app);
        }
    }
}
