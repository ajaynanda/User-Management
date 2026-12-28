import { ChangeDetectorRef, Component, inject, OnInit, signal } from '@angular/core';
import { User } from './user';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs';

@Component({
  selector: 'app-root',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App implements OnInit {
  protected readonly title = signal('testang');
  userService = inject(User);
  changeDetector = inject(ChangeDetectorRef);
  searchControl = new FormControl(null);
  userData: any = [];
  selectedUserId: number | null = null;
  userForm = new FormGroup({
    name: new FormControl(''),
    phone: new FormControl(''),
  });
  ngOnInit(): void {
    this.searchControl.valueChanges
      .pipe(
        debounceTime(500),
        distinctUntilChanged(),
        switchMap((val) => {
          if (val) {
            return this.userService.searchUser(val);
          }

          return this.userService.getUsers();
        }),
      )
      .subscribe((value: any) => {
        console.log(value.users);
        this.userData = value.users.map((val: any) => {
          const data = { id: val.id, name: val.firstName, phone: val.phone };
          return data;
        });
        this.changeDetector.markForCheck();
      });
    this.getUsers();
  }

  deleteUser(user: any) {
    console.log(user, 'user deleted');
    this.userService.deleteUser(user.id).subscribe((res: any) => {
      console.log(res, 'responses deleted');
      if (res) {
        this.userData = this.userData.filter((val: any) => val.id !== user.id);
        this.changeDetector.markForCheck();
        console.log(this.userData, 'usedata');
      }
    });
  }

  updateUser(userdata: any) {
    this.selectedUserId = userdata.id;
    this.userForm.setValue({
      name: userdata.name,
      phone: userdata.phone,
    });
  }

  clearForm() {
    this.selectedUserId = null;
    this.userForm.reset();
    this.changeDetector.markForCheck();
  }

  getUsers() {
    this.userService.getUsers().subscribe((data: any) => {
      console.log(data.users);
      this.userData = data.users.map((val: any) => {
        const data = { id: val.id, name: val.firstName, phone: val.phone };
        return data;
      });
      this.changeDetector.markForCheck();
      console.log(this.userData);
    });
  }

  submit() {
    const data = {
      firstName: this.userForm.value.name,
      phone: this.userForm.value.phone,
    };

    if (this.selectedUserId !== null) {
      this.userService.updateUser(this.selectedUserId, data).subscribe((res: any) => {
        this.userData = this.userData.map((user: any) => {
          if (user.id === this.selectedUserId) {
            return {
              id: user.id,
              name: res.firstName,
              phone: res.phone,
            };
          }

          return user;
        });

        this.selectedUserId = null;
        this.userForm.reset();
        this.changeDetector.markForCheck();
      });
    } else {
      this.userService.addUser(data).subscribe((res: any) => {
        this.userData.push({
          id: res.id,
          name: res.firstName,
          phone: res.phone,
        });

        this.userForm.reset();
        this.changeDetector.markForCheck();
      });
    }
  }
}
