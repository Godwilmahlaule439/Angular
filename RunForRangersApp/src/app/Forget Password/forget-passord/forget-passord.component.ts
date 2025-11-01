import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NavBarDefaultComponent } from "../../nav-bar-default/nav-bar-default.component";
import { UserService } from '../../API-Services/user.service';
import { Router } from '@angular/router';
import { IForgetPassword } from '../../Interfaces/IForgetPassword';

@Component({
  selector: 'app-forget-password',
  standalone: true,
  imports: [CommonModule, FormsModule, NavBarDefaultComponent],
  templateUrl: './forget-passord.component.html',
  styleUrl: './forget-passord.component.css'
})
export class ForgetPasswordComponent implements OnInit {
 
 
  email: string = '';
  showCodeInput: boolean = false;
  code: string[] = ['', '', '', '', ''];

  credentials:IForgetPassword = {email:"",code:""};

constructor(private userService:UserService,private router: Router){};


ngOnInit(): void {
  this.email = '';
  this.showCodeInput = false;
  this.code = ['', '', '', '', ''];
}

// Forget password Functionality






  ///////////////
 verifyEmail() {
  if (this.email) {
    console.log(this.email);
    this.userService.ForgetPassword(this.email).subscribe({
      next: (response) => {
        console.log('Reset email sent successfully:', response);
        this.credentials = response;
        this.showCodeInput = true;
        // Optionally show a success alert to the user
      },
      error: (err) => {
        console.error('Error sending reset email:', err);
        // Optionally show an error alert to the user
      }
    });
  }
}


  onCodeInput(event: any, index: number) {
    const value = event.target.value;

    if (!/^\d*$/.test(value)) {
      event.target.value = '';
      this.code[index] = '';
      return;
    }

    this.code[index] = value;

    if (value && index < 4) {
      const nextInput = document.querySelector(`input[name="code${index + 2}"]`) as HTMLInputElement;
      if (nextInput) {
        nextInput.focus();
      }
    }
  }

  onKeyDown(event: any, index: number) {
    if (event.key === 'Backspace' && !this.code[index] && index > 0) {
      const prevInput = document.querySelector(`input[name="code${index}"]`) as HTMLInputElement;
      if (prevInput) {
        prevInput.focus();
      }
    }
  }

  onCodeSubmit() {
    const fullCode = this.code.join('');
    if (this.isCodeComplete()) {
      console.log('Verifying code:', fullCode);
      this.credentials = {email: this.email, code: fullCode};
      this.userService.ForgetPasswordLogin(this.credentials).subscribe(
      (response:any) => {
         console.log("This is the response"+response);
        if(response.roleId <3)
         {
          sessionStorage.setItem('userData', JSON.stringify(response));
          this.navigateToUserProfile();


        console.log(response);
      }
        else
      {    sessionStorage.setItem('adminData', JSON.stringify(response));
        this.navigateToAdminProfile();
        console.log(response);
      }
      }),
      (error:any) =>{
         console.error('Error with Forget Password Code:', error);
      }
      

      // Handle success (e.g., navigate to reset password form)
    }
  }

  updatePassword(password: string, confirmPassword: string) {
    if (password && confirmPassword) {
      if (password === confirmPassword) {
        console.log('Updating password for:', this.email);
      } else {
        console.error('Passwords do not match');
      }
    }
  }

  isCodeComplete(): boolean {
    return this.code.every(digit => digit !== '');
  }

  goBack() {
    this.showCodeInput = false;
    this.code = ['', '', '', '', ''];
  }

navigateToUserProfile()
{
  this.router.navigate(['/edit-user-profile']);
}

navigateToAdminProfile(){
  this.router.navigate(['/update-admin']);
}

}
