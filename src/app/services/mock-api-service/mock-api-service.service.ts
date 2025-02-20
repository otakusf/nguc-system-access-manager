// mock-api.service.ts
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';
import { User } from './user.model';

@Injectable({
  providedIn: 'root',
})
export class MockApiService {
  private users: User[] = [];
  private nextId = 1;

  constructor() {
    // Initialize with some mock data if needed
    this.users = [
      { id: 1, name: 'John Doe', email: 'john.doe@example.com' },
      { id: 2, name: 'Jane Smith', email: 'jane.smith@example.com' },
    ];
    this.nextId = this.users.length + 1;
  }

  private simulateDelay<T>(data: T): Observable<T> {
    return of(data).pipe(delay(1000)); // Delay response by 1 second
  }

  // CREATE
  addUser(user: Omit<User, 'id'>): Observable<User> {
    const newUser: User = { id: this.nextId++, ...user };
    this.users.push(newUser);
    return this.simulateDelay(newUser);
  }

  // READ
  getUsers(): Observable<User[]> {
    return this.simulateDelay(this.users);
  }

  getUserById(id: number): Observable<User | undefined> {
    const user = this.users.find((u) => u.id === id);
    return this.simulateDelay(user);
  }

  // UPDATE
  updateUser(updatedUser: User): Observable<User | undefined> {
    const index = this.users.findIndex((u) => u.id === updatedUser.id);
    if (index !== -1) {
      this.users[index] = updatedUser;
      return this.simulateDelay(updatedUser);
    }
    return this.simulateDelay(undefined);
  }

  // DELETE
  deleteUser(id: number): Observable<boolean> {
    const index = this.users.findIndex((u) => u.id === id);
    if (index !== -1) {
      this.users.splice(index, 1);
      return this.simulateDelay(true);
    }
    return this.simulateDelay(false);
  }
}
