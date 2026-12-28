import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

export interface UserApiData {
  id: number;
  firstName: string;
  phone: string;
}

export interface UserListResponse {
  users: UserApiData[];
}

export interface UserWriteData {
  firstName: string;
  phone: string;
}

export interface DeleteUserResponse {
  id: number;
}

@Injectable({
  providedIn: 'root',
})
export class User {
  http = inject(HttpClient);

  getUsers() {
    return this.http.get<UserListResponse>('https://dummyjson.com/users');
  }

  addUser(data: UserWriteData) {
    return this.http.post<UserApiData>('https://dummyjson.com/users/add', data);
  }

  updateUser(id: number, data: UserWriteData) {
    return this.http.put<UserApiData>(`https://dummyjson.com/users/${id}`, data);
  }

  deleteUser(id: number) {
    return this.http.delete<DeleteUserResponse>(`https://dummyjson.com/users/${id}`);
  }

  searchUser(search: string) {
    return this.http.get<UserListResponse>(
      `https://dummyjson.com/users/search?q=${encodeURIComponent(search)}`,
    );
  }
}
