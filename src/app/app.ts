import { ChangeDetectorRef, Component, inject, OnInit, signal } from '@angular/core';
import { User, UserApiData, UserWriteData } from './user';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs';

interface UserData {
  id: number;
  name: string;
  phone: string;
}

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
  searchControl = new FormControl<string | null>(null);
  userData: UserData[] = [];
  selectedUserId: number | null = null;
  userForm = new FormGroup({
    name: new FormControl('', { nonNullable: true }),
    phone: new FormControl('', { nonNullable: true }),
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
        this.userData = value.users.map((val: any) => {
          const data = { id: val.id, name: val.firstName, phone: val.phone };
          return data;
        });
        this.changeDetector.markForCheck();
      });
    this.getUsers();
  }

  deleteUser(user: UserData) {
    this.userService.deleteUser(user.id).subscribe((res) => {
      if (res) {
        this.userData = this.userData.filter((value) => value.id !== user.id);
        this.changeDetector.markForCheck();
      }
    });
  }

  updateUser(userdata: UserData) {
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
      this.userData = data.users.map((val: any) => {
        const data = { id: val.id, name: val.firstName, phone: val.phone };
        return data;
      });
      this.changeDetector.markForCheck();
    });
  }

  submit() {
    const formValue = this.userForm.getRawValue();
    const data: UserWriteData = {
      firstName: formValue.name,
      phone: formValue.phone,
    };

    if (this.selectedUserId !== null) {
      this.userService.updateUser(this.selectedUserId, data).subscribe((res) => {
        this.userData = this.userData.map((user) => {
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
      this.userService.addUser(data).subscribe((res) => {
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
