import { Injectable } from '@angular/core';
import { MessageService } from 'primeng/api';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {

   constructor(private messageService: MessageService) {}

  show(
    severity: 'success' | 'info' | 'warn' | 'error',
    summary: string,
    detail: string,
    key: string = 'layout-toast' 
  ): void {
    this.messageService.add({ key, severity, summary, detail });
  }

  success(summary: string, detail: string, key: string = 'layout-toast') {
    this.show('success', summary, detail, key);
  }

  info(summary: string, detail: string, key: string = 'layout-toast') {
    this.show('info', summary, detail, key);
  }

  warn(summary: string, detail: string, key: string = 'layout-toast') {
    this.show('warn', summary, detail, key);
  }

  error(summary: string, detail: string, key: string = 'layout-toast') {
    this.show('error', summary, detail, key);
  }
}