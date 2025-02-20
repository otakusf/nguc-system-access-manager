import { Component, effect, input, output } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { User } from '../../../services/mock-api-service/user.model';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { CommonModule } from '@angular/common';
import { InputTextModule } from 'primeng/inputtext';
import { FloatLabelModule } from 'primeng/floatlabel';

@Component({
  selector: 'app-user-example-form',
  imports: [
    ReactiveFormsModule,
    CommonModule,
    ButtonModule,
    FloatLabelModule,
    InputTextModule
  ],
  templateUrl: './user-example-form.component.html',
  styleUrl: './user-example-form.component.scss'
})
export class UserExampleFormComponent {

  userForm!: FormGroup;

  user = input.required<User>();

  onConfirm = output<User>();
  onCancel= output();

  constructor(
    private readonly fb: FormBuilder,
  ) {

    effect(()=>{
      this.userForm.patchValue({
        name: this.user().name,
        email: this.user().email,
      })
    })

  }

  ngOnInit(): void {
    this.userForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
    });
  }

  onSubmit(){
    if (this.userForm.valid) {

      let newUserInfo: User = this.userForm.value;
      newUserInfo.id = this.user().id

      this.userForm.reset();
      this.onConfirm.emit(newUserInfo);
    } else {
      // this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Invalid Form!' });
    }
    
  }

  onCancelClick(){
    this.userForm.reset();
    this.onCancel.emit();
  }

}
