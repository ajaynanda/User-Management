import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class User {
  http = inject(HttpClient);

  getUsers() {
    return this.http.get('https://dummyjson.com/users');
  }

  addUser(data: any) {
    return this.http.post('https://dummyjson.com/users/add', data);
  }

  updateUser(id: number, data: any) {
    return this.http.put(`https://dummyjson.com/users/${id}`, data);
  }

  deleteUser(id: number) {
    return this.http.delete(`https://dummyjson.com/users/${id}`);
  }

  searchUser(search: any) {
    return this.http.get(`https://dummyjson.com/users/search?q=${search}`);
  }
}
