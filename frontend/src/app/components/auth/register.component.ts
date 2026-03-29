import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

function dobValidator(control: AbstractControl): ValidationErrors | null {
  if (!control.value) return null;
  const dob = new Date(control.value);
  const now = new Date();
  let age = now.getFullYear() - dob.getFullYear();
  if (now.getMonth() < dob.getMonth() || (now.getMonth() === dob.getMonth() && now.getDate() < dob.getDate())) {
    age--;
  }
  if (age <= 18 || age >= 70) {
    return { invalidAge: true };
  }
  return null;
}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="toast-container" *ngIf="toastMessage">
      <div class="toast animate-in" [class.success]="toastType === 'success'" [class.error]="toastType === 'error'">
        {{ toastMessage }}
      </div>
    </div>

    <div class="auth-container animate-in">
      <div class="glass-card register-card">
        <div class="text-center mb-6">
          <h2 class="auth-title">Create Account</h2>
          <p class="auth-subtitle">Join ElevateHire to streamline your hiring</p>
        </div>
        
        <div class="role-selector mb-6">
          <button [class.active]="selectedRole === 'CANDIDATE'" (click)="selectRole('CANDIDATE')">Candidate</button>
          <button [class.active]="selectedRole === 'INTERVIEWER'" (click)="selectRole('INTERVIEWER')">Interviewer</button>
          <button [class.active]="selectedRole === 'ORG'" (click)="selectRole('ORG')">Organization</button>
        </div>
        
        <!-- Candidate Form -->
        <form *ngIf="selectedRole === 'CANDIDATE'" [formGroup]="candidateForm" (ngSubmit)="onSubmit(candidateForm)">
          <div class="form-grid">
            <div class="form-group">
              <label>Full Name *</label>
              <input type="text" class="form-control" formControlName="name">
              <span class="form-error" *ngIf="candidateForm.get('name')?.hasError('required') && candidateForm.get('name')?.touched">Name is required</span>
              <span class="form-error" *ngIf="candidateForm.get('name')?.hasError('pattern') && candidateForm.get('name')?.touched">Name can only contain letters and spaces</span>
            </div>
            <div class="form-group">
              <label>Email Address *</label>
              <input type="email" class="form-control" formControlName="email">
              <span class="form-error" *ngIf="candidateForm.get('email')?.invalid">Valid email required</span>
            </div>
            <div class="form-group">
              <label>Password *</label>
              <input type="password" class="form-control" formControlName="password">
              <span class="form-error" *ngIf="candidateForm.get('password')?.invalid">At least 8 chars, 1 uppercase, 1 lowercase, 1 number</span>
            </div>
            <div class="form-group">
              <label>Phone Number *</label>
              <input type="text" class="form-control" formControlName="phone">
              <span class="form-error" *ngIf="candidateForm.get('phone')?.invalid">Must be exactly 10 digits &amp; start with 6, 7, 8, or 9</span>
            </div>
            <div class="form-group">
              <label>Aadhaar Number *</label>
              <input type="text" class="form-control" formControlName="aadhaar">
              <span class="form-error" *ngIf="candidateForm.get('aadhaar')?.invalid">Must be exactly 12 digits</span>
            </div>
            <div class="form-group">
              <label>Date of Birth *</label>
              <input type="date" class="form-control" formControlName="dob">
              <span class="form-error" *ngIf="candidateForm.get('dob')?.invalid">Age must be > 18 and < 70</span>
            </div>
            <div class="form-group">
              <label>Gender *</label>
              <select class="form-control" formControlName="gender">
                <option value="">Select Gender...</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
              <span class="form-error" *ngIf="candidateForm.get('gender')?.invalid">Gender is required</span>
            </div>
            <div class="form-group">
              <label>Highest Qualification *</label>
              <select class="form-control" formControlName="highestQualification">
                <option value="">Select Degree...</option>
                <option value="B.Tech">B.Tech</option>
                <option value="M.Tech">M.Tech</option>
                <option value="BCA">BCA</option>
                <option value="MCA">MCA</option>
                <option value="B.Sc">B.Sc</option>
                <option value="Other">Other</option>
              </select>
              <span class="form-error" *ngIf="candidateForm.get('highestQualification')?.invalid">Required</span>
            </div>
            <div class="form-group" *ngIf="candidateForm.get('highestQualification')?.value === 'Other'">
              <label>Specify Qualification *</label>
              <input type="text" class="form-control" formControlName="otherEducation">
              <span class="form-error" *ngIf="candidateForm.get('otherEducation')?.invalid">Required</span>
            </div>
            <div class="form-group">
              <label>Tech Stack / Skills *</label>
              <input type="text" class="form-control" formControlName="skills" placeholder="Java, Spring Boot, React...">
              <span class="form-error" *ngIf="candidateForm.get('skills')?.invalid">Tech Stack is required</span>
            </div>
            <div class="form-group">
              <label>LinkedIn / Profile URL</label>
              <input type="text" class="form-control" formControlName="linkedinUrl" placeholder="https://linkedin.com/in/username">
            </div>
            <div class="form-group col-span-2">
              <label>Experience Details * <span style="font-size:12px;color:var(--text-muted);">(years of experience, previous employers and roles)</span></label>
              <textarea class="form-control" rows="4" formControlName="experienceDetails"
                placeholder="e.g. 3 years of experience. Infosys (2020-2022) – Java Developer, TCS (2022-2024) – Senior Backend Engineer."></textarea>
              <span class="form-error" *ngIf="candidateForm.get('experienceDetails')?.invalid">Experience details are required</span>
            </div>
            <div class="form-group col-span-2">
              <label>Upload Resume / Experience Letter <span style="font-size:12px;color:var(--text-muted);">(Optional)</span></label>
              <input type="file" class="form-control" (change)="onFileSelected($event)" accept=".pdf,.doc,.docx">
            </div>
          </div>
          <button type="submit" class="btn-primary w-100 mt-6" [disabled]="!candidateForm.valid || isLoading">Register</button>
        </form>

        <!-- Interviewer Form -->
        <form *ngIf="selectedRole === 'INTERVIEWER'" [formGroup]="interviewerForm" (ngSubmit)="onSubmit(interviewerForm)">
          <div class="form-grid">
            <div class="form-group">
              <label>Full Name *</label>
              <input type="text" class="form-control" formControlName="name">
              <span class="form-error" *ngIf="interviewerForm.get('name')?.hasError('required') && interviewerForm.get('name')?.touched">Name is required</span>
              <span class="form-error" *ngIf="interviewerForm.get('name')?.hasError('pattern') && interviewerForm.get('name')?.touched">Name can only contain letters and spaces</span>
            </div>
            <div class="form-group">
              <label>Email *</label>
              <input type="email" class="form-control" formControlName="email">
              <span class="form-error" *ngIf="interviewerForm.get('email')?.invalid">Valid email required</span>
            </div>
            <div class="form-group">
              <label>Password *</label>
              <input type="password" class="form-control" formControlName="password">
              <span class="form-error" *ngIf="interviewerForm.get('password')?.invalid">At least 8 chars, 1 uppercase, 1 lowercase, 1 number</span>
            </div>
            <div class="form-group">
              <label>Phone *</label>
              <input type="text" class="form-control" formControlName="phone">
              <span class="form-error" *ngIf="interviewerForm.get('phone')?.invalid">Must be exactly 10 digits &amp; start with 6, 7, 8, or 9</span>
            </div>
            <div class="form-group">
              <label>Aadhaar *</label>
              <input type="text" class="form-control" formControlName="aadhaar">
              <span class="form-error" *ngIf="interviewerForm.get('aadhaar')?.invalid">Must be exactly 12 digits</span>
            </div>
            <div class="form-group">
              <label>Tech Stack / Expertise *</label>
              <input type="text" class="form-control" formControlName="skills" placeholder="Java, Python, System Design...">
              <span class="form-error" *ngIf="interviewerForm.get('skills')?.invalid">Required</span>
            </div>
            <div class="form-group">
              <label>LinkedIn / Profile URL</label>
              <input type="text" class="form-control" formControlName="linkedinUrl" placeholder="https://linkedin.com/in/username">
            </div>
            <div class="form-group col-span-2">
              <label>Current Organization *</label>
              <input type="text" class="form-control" formControlName="currentOrganization" placeholder="Company you currently work at">
              <span class="form-error" *ngIf="interviewerForm.get('currentOrganization')?.invalid">Required</span>
            </div>
            <div class="form-group col-span-2">
              <label>Experience Details * <span style="font-size:12px;color:var(--text-muted);">(total years, previous organizations and roles)</span></label>
              <textarea class="form-control" rows="4" formControlName="experienceDetails"
                placeholder="e.g. 8 years of experience. Google (2018-2021) – Senior SDE, Amazon (2021-Present) – Principal Engineer. Specialized in distributed systems."></textarea>
              <span class="form-error" *ngIf="interviewerForm.get('experienceDetails')?.invalid">Experience details are required</span>
            </div>
            <div class="form-group col-span-2">
              <label>Upload Experience Letter / Resume <span style="font-size:12px;color:var(--text-muted);">(Optional)</span></label>
              <input type="file" class="form-control" (change)="onFileSelected($event)" accept=".pdf,.doc,.docx">
            </div>
          </div>
          <button type="submit" class="btn-primary w-100 mt-6" [disabled]="!interviewerForm.valid || isLoading">Register</button>
        </form>

        <!-- Organization Form -->
        <form *ngIf="selectedRole === 'ORG'" [formGroup]="orgForm" (ngSubmit)="onSubmit(orgForm)">
          <div class="form-grid">
            <div class="form-group">
              <label>Organization Name *</label>
              <input type="text" class="form-control" formControlName="name">
              <span class="form-error" *ngIf="orgForm.get('name')?.hasError('required') && orgForm.get('name')?.touched">Required</span>
            </div>
            <div class="form-group">
              <label>Company Email *</label>
              <input type="email" class="form-control" formControlName="email">
              <span class="form-error" *ngIf="orgForm.get('email')?.invalid">Valid email required</span>
            </div>
            <div class="form-group">
              <label>Password *</label>
              <input type="password" class="form-control" formControlName="password">
              <span class="form-error" *ngIf="orgForm.get('password')?.invalid">At least 8 chars, 1 uppercase, 1 lowercase, 1 number</span>
            </div>
            <div class="form-group">
              <label>Contact Phone *</label>
              <input type="text" class="form-control" formControlName="contactPhone">
              <span class="form-error" *ngIf="orgForm.get('contactPhone')?.invalid">Must be exactly 10 digits &amp; start with 6, 7, 8, or 9</span>
            </div>
            <div class="form-group">
              <label>Industry Type *</label>
              <input type="text" class="form-control" formControlName="industryType">
              <span class="form-error" *ngIf="orgForm.get('industryType')?.invalid">Required</span>
            </div>
            <div class="form-group">
              <label>Contact Person *</label>
              <input type="text" class="form-control" formControlName="contactPerson">
              <span class="form-error" *ngIf="orgForm.get('contactPerson')?.hasError('required') && orgForm.get('contactPerson')?.touched">Required</span>
              <span class="form-error" *ngIf="orgForm.get('contactPerson')?.hasError('pattern') && orgForm.get('contactPerson')?.touched">Contact person name can only contain letters and spaces</span>
            </div>
            <div class="form-group col-span-2">
              <label>Address *</label>
              <input type="text" class="form-control" formControlName="address">
              <span class="form-error" *ngIf="orgForm.get('address')?.invalid">Required</span>
            </div>
            <div class="form-group col-span-2">
              <label>Website *</label>
              <input type="text" class="form-control" formControlName="website" placeholder="https://yourcompany.com">
              <span class="form-error" *ngIf="orgForm.get('website')?.invalid">Required</span>
            </div>
          </div>
          <button type="submit" class="btn-primary w-100 mt-6" [disabled]="!orgForm.valid || isLoading">Register</button>
        </form>

        <p class="auth-footer text-center mt-6">
          Already have an account? <a routerLink="/login">Login here</a>
        </p>
      </div>
    </div>
  `,
  styles: [`
    .col-span-2 { grid-column: span 2; }
    .toast-container { position: fixed; bottom: 20px; right: 20px; z-index: 9999; }
    .toast { padding: 12px 24px; border-radius: 8px; color: white; font-weight: 500; box-shadow: 0 4px 12px rgba(0,0,0,0.15); }
    .toast.success { background: #10b981; }
    .toast.error { background: #ef4444; }
    .auth-container { display: flex; justify-content: center; align-items: flex-start; min-height: calc(100vh - 120px); padding-top: 40px; padding-bottom: 40px;}
    .register-card { width: 100%; max-width: 700px; padding: 40px; }
    .auth-title { font-size: 28px; font-weight: 700; margin-bottom: 8px; text-align: center; background: linear-gradient(135deg, #fff, #94a3b8); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
    .auth-subtitle { color: var(--text-muted); font-size: 15px; text-align: center; }
    .role-selector { display: flex; background: rgba(15, 23, 42, 0.6); border-radius: 12px; overflow: hidden; border: 1px solid var(--glass-border); }
    .role-selector button { flex: 1; padding: 14px; background: transparent; color: var(--text-muted); border: none; font-weight: 500; font-size: 14px; cursor: pointer; transition: all 0.3s; }
    .role-selector button:hover { background: rgba(255, 255, 255, 0.05); }
    .role-selector button.active { background: var(--primary); color: white; box-shadow: 0 0 20px rgba(59, 130, 246, 0.3); }
    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0 20px; }
    .form-error { display: block; height: 16px; font-size: 12px; color: #ef4444; margin-top: 4px; }
    .mb-6 { margin-bottom: 24px; }
    .mt-6 { margin-top: 24px; }
    .mb-4 { margin-bottom: 16px; }
    .text-center { text-align: center; }
    .w-100 { width: 100%; }
    .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }
    .auth-footer { color: var(--text-muted); font-size: 14px; }
    .auth-footer a { color: var(--primary); text-decoration: none; font-weight: 500; }
    @media (max-width: 600px) { .form-grid { grid-template-columns: 1fr; } .role-selector { flex-direction: column; } .col-span-2 { grid-column: span 1; } }
  `]
})
export class RegisterComponent {
  selectedRole: 'CANDIDATE' | 'INTERVIEWER' | 'ORG' = 'CANDIDATE';
  selectedFile: File | null = null;
  submitted = false;

  candidateForm: FormGroup;
  interviewerForm: FormGroup;
  orgForm: FormGroup;

  isLoading = false;
  toastMessage = '';
  toastType = '';

  passwordPattern = '^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)[a-zA-Z\\d\\S]{8,}$';
  phonePattern = '^[6-9]\\d{9}$';
  aadhaarPattern = '^\\d{12}$';
  namePattern = '^[a-zA-Z\\s.]+$';

  constructor(private fb: FormBuilder, private authService: AuthService, private router: Router) {
    this.candidateForm = this.fb.group({
      name: ['', [Validators.required, Validators.pattern(this.namePattern)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.pattern(this.passwordPattern)]],
      phone: ['', [Validators.required, Validators.pattern(this.phonePattern)]],
      aadhaar: ['', [Validators.required, Validators.pattern(this.aadhaarPattern)]],
      dob: ['', [Validators.required, dobValidator]],
      gender: ['', Validators.required],
      highestQualification: ['', Validators.required],
      otherEducation: [''],
      skills: ['', Validators.required],
      experienceDetails: ['', Validators.required],
      linkedinUrl: ['']
    });

    this.candidateForm.get('highestQualification')?.valueChanges.subscribe(val => {
      const otherControl = this.candidateForm.get('otherEducation');
      if (val === 'Other') {
        otherControl?.setValidators([Validators.required]);
      } else {
        otherControl?.clearValidators();
      }
      otherControl?.updateValueAndValidity();
    });

    this.interviewerForm = this.fb.group({
      name: ['', [Validators.required, Validators.pattern(this.namePattern)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.pattern(this.passwordPattern)]],
      phone: ['', [Validators.required, Validators.pattern(this.phonePattern)]],
      aadhaar: ['', [Validators.required, Validators.pattern(this.aadhaarPattern)]],
      skills: ['', Validators.required],
      currentOrganization: ['', Validators.required],
      experienceDetails: ['', Validators.required],
      linkedinUrl: ['']
    });

    this.orgForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.pattern(this.passwordPattern)]],
      contactPhone: ['', [Validators.required, Validators.pattern(this.phonePattern)]],
      address: ['', Validators.required],
      industryType: ['', Validators.required],
      website: ['', Validators.required],
      contactPerson: ['', [Validators.required, Validators.pattern(this.namePattern)]]
    });
  }

  showToast(msg: string, type: 'success' | 'error') {
    this.toastMessage = msg;
    this.toastType = type;
    setTimeout(() => this.toastMessage = '', 4000);
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) this.selectedFile = file;
  }

  selectRole(role: 'CANDIDATE' | 'INTERVIEWER' | 'ORG') {
    this.selectedRole = role;
    this.submitted = false;
    this.selectedFile = null;
  }

  hasError(form: FormGroup, field: string) {
    return form.get(field)?.invalid;
  }

  onSubmit(form: FormGroup) {
    this.submitted = true;
    if (form.valid) {
      this.isLoading = true;
      let req$: any;

      if (this.selectedRole === 'CANDIDATE' || this.selectedRole === 'INTERVIEWER') {
        // Map experienceDetails textarea to fields the backend expects
        const formValue = { ...form.value };
        formValue.previousWorkplaces = formValue.experienceDetails;
        formValue.experience = 0;
        delete formValue.experienceDetails;

        const formData = new FormData();
        if (this.selectedFile) formData.append('resume', this.selectedFile);
        const blob = new Blob([JSON.stringify(formValue)], { type: 'application/json' });
        formData.append(this.selectedRole === 'CANDIDATE' ? 'candidateData' : 'interviewerData', blob);

        req$ = this.selectedRole === 'CANDIDATE'
          ? this.authService.registerCandidate(formData)
          : this.authService.registerInterviewer(formData);
      } else {
        req$ = this.authService.registerOrganization(form.value);
      }

      req$.subscribe({
        next: (res: any) => {
          this.isLoading = false;
          this.showToast('Registration successful! Please login pending admin approval.', 'success');
          setTimeout(() => this.router.navigate(['/login']), 2000);
        },
        error: (err: any) => {
          this.isLoading = false;
          this.showToast(err.error?.message || 'Registration failed. Please try again.', 'error');
        }
      });
    }
  }
}
