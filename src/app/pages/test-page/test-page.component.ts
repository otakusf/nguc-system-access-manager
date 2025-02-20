import { Component, signal } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { FloatLabelModule } from 'primeng/floatlabel';
import { InputTextModule } from 'primeng/inputtext';
import { DatePickerModule } from 'primeng/datepicker';
import { SelectModule } from 'primeng/select';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { BreadcrumbModule } from 'primeng/breadcrumb';
import { MenuItem, MessageService } from 'primeng/api';
import { SelectButtonModule } from 'primeng/selectbutton';
import { ChipModule } from 'primeng/chip';
import { Steps, StepsModule } from 'primeng/steps';
import { PasswordModule } from 'primeng/password';
import { OrderListModule } from 'primeng/orderlist';
import { TooltipModule } from 'primeng/tooltip';
import { CardModule } from 'primeng/card';
import { LoadingFrogComponent } from "../../components/loading-frog/loading-frog/loading-frog.component";
import { DialogModule } from 'primeng/dialog';
import { MultiSelectModule } from 'primeng/multiselect';
import { User } from '../../services/mock-api-service/user.model';
import { MockApiService } from '../../services/mock-api-service/mock-api-service.service';
import { UserExampleFormComponent } from "../../components/user-example-form/user-example-form/user-example-form.component";

@Component({
  selector: 'app-test-page',
  imports: [
    TableModule,
    ButtonModule,
    InputTextModule,
    DatePickerModule,
    SelectModule,
    BreadcrumbModule,
    ToggleSwitchModule,
    FloatLabelModule,
    ChipModule,
    StepsModule,
    PasswordModule,
    OrderListModule,
    TooltipModule,
    CardModule,
    DialogModule,
    SelectButtonModule,
    MultiSelectModule,
    UserExampleFormComponent
],
  templateUrl: './test-page.component.html',
  styleUrl: './test-page.component.scss'
})
export class TestPageComponent {

  
  users = signal<User[]>([]);
  
  userEdit = signal<User>({email: "", id: -1, name:""});

  activeIndex: number = 0;

  parameter?: string;

  visible = false


  constructor (
    private readonly userMockService: MockApiService,
    private readonly messageService: MessageService,
  ){}

  ngOnInit(){
    this.userMockService.getUsers().subscribe({
      next: (res)=>{
        this.users.set(res);
      },
    })
  }

  onDialogConfirm(userInfo: User){
    this.visible=false

    if (userInfo.id == -1){
      this.postNewUser(userInfo);
      return
    }

    this.updateUser(userInfo);

  }

  updateUser(userInfo: User){

    this.userMockService.updateUser(userInfo).subscribe(
      {
        next:(res)=>{
          console.log("bruh")
          if (!res){
            this.messageService.add({ key: 'layout-toast',severity: 'danger', summary: 'Error', detail: 'User updated error!' });
            return
          }
          // Update the users signal using the 'update' method
          this.users.update(users =>
            users.map(user => user.id === res.id ? res: user)
          );
          // Show success message
          this.messageService.add({key: 'layout-toast', severity: 'success', summary: 'Success', detail: 'User updated successfully!' });
        },
        error: (err)=>{

          this.messageService.add({key: 'layout-toast', severity: 'danger', summary: 'Error', detail: 'User updated error!' });
        }

      } 
      )

  }


  postNewUser(userInfo: User){

    this.userMockService.addUser(userInfo).subscribe(
      {
        next:(res)=>{
          if (!res){
            this.messageService.add({ key: 'layout-toast',severity: 'danger', summary: 'Error', detail: 'User create error!' });
            return
          }

          console.log('add new User')
          // In this case, the subscribe of the getUser will update the new user

          // Show success message
          this.messageService.add({key: 'layout-toast', severity: 'success', summary: 'Success', detail: 'User create successfully!' });
        },
        error: (err)=>{

          this.messageService.add({key: 'layout-toast', severity: 'danger', summary: 'Error', detail: 'User create error!' });
        }

      } 
      )

  }

  onUserDelete(userId: number){
    this.userMockService.deleteUser(userId).subscribe({
      next: (res)=>{
        if (res) {
          this.messageService.add({key: 'layout-toast', severity: 'success', summary: 'Success', detail: 'User delete successfully!' });
          return;
        }

          this.messageService.add({key: 'layout-toast', severity: 'danger', summary: 'Success', detail: 'User delete error!' });
      }
    })
  }

  onNewUser(){
    let newUser: User = {
      email: '',
      id: -1,
      name: ''
    };
    this.userEdit.set(newUser);
    this.visible= true;
  }


  onCancel(){
    this.visible=false;
  }

  showUserEdit(user: User){
    this.userEdit.set(user);
    this.visible = true;
  }

}
