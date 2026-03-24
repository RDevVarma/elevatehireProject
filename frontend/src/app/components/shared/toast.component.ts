import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService, ToastMessage } from '../../core/services/toast.service';
import { Subscription } from 'rxjs';
import { trigger, state, style, transition, animate } from '@angular/animations';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast-container">
      <div *ngFor="let toast of toasts; let i = index" 
           class="toast-message" 
           [ngClass]="'toast-' + toast.type"
           [@toastAnimation]="'in'">
        <div class="toast-indicator"></div>
        <div class="toast-content">{{toast.message}}</div>
        <button class="toast-close" (click)="removeToast(i)">&times;</button>
      </div>
    </div>
  `,
  styles: [`
    .toast-container {
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 9999;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .toast-message {
      display: flex;
      align-items: stretch;
      min-width: 300px;
      max-width: 450px;
      background: rgba(15, 23, 42, 0.95);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 8px;
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5);
      overflow: hidden;
      color: white;
    }
    .toast-indicator {
      width: 6px;
      flex-shrink: 0;
    }
    .toast-success .toast-indicator { background: #10b981; }
    .toast-error .toast-indicator { background: #ef4444; }
    .toast-info .toast-indicator { background: #3b82f6; }
    .toast-content {
      padding: 16px;
      flex-grow: 1;
      font-size: 14px;
      font-weight: 500;
    }
    .toast-close {
      background: transparent;
      border: none;
      color: rgba(255,255,255,0.5);
      padding: 0 16px;
      cursor: pointer;
      font-size: 20px;
      transition: color 0.2s;
    }
    .toast-close:hover {
      color: white;
    }
  `],
  animations: [
    trigger('toastAnimation', [
      state('in', style({ opacity: 1, transform: 'translateX(0)' })),
      transition('void => *', [
        style({ opacity: 0, transform: 'translateX(100%)' }),
        animate('0.3s ease-out')
      ]),
      transition('* => void', [
        animate('0.3s ease-in', style({ opacity: 0, transform: 'translateX(100%)' }))
      ])
    ])
  ]
})
export class ToastComponent implements OnInit, OnDestroy {
  toasts: ToastMessage[] = [];
  private subscription!: Subscription;

  constructor(private toastService: ToastService) {}

  ngOnInit() {
    this.subscription = this.toastService.toast$.subscribe(toast => {
      this.toasts.push(toast);
      setTimeout(() => {
        this.removeToast(0); // removes oldest toast after duration
      }, toast.duration || 3000);
    });
  }

  ngOnDestroy() {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  removeToast(index: number) {
    this.toasts.splice(index, 1);
  }
}
