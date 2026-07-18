import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { shareReplay } from 'rxjs/operators';
import { AuthService, ManagedUser } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class UserDirectoryService {
  private users$?: Observable<ManagedUser[]>;

  constructor(private authService: AuthService) {}

  getUsers(forceRefresh = false) {
    if (!this.users$ || forceRefresh) {
      this.users$ = this.authService.getAllUsers().pipe(shareReplay(1));
    }

    return this.users$;
  }

  getUsersByRoles(roles: string[]) {
    const normalizedRoles = roles.map((role) => role.toUpperCase());
    return this.getUsers().pipe(
      shareReplay(1)
    );
  }

  filterUsersByRoles(users: ManagedUser[], roles: string[]) {
    const normalizedRoles = roles.map((role) => role.toUpperCase());
    return users.filter((user) => normalizedRoles.includes((user.role || '').toUpperCase()));
  }

  getDisplayName(userId: number | string | null | undefined, users: ManagedUser[], fallback = '-') {
    if (userId === null || userId === undefined || userId === '') {
      return fallback;
    }

    const numericId = Number(userId);
    if (!Number.isFinite(numericId)) {
      return fallback;
    }

    const match = users.find((user) => user.id === numericId);
    return match?.name?.trim() || fallback;
  }
}
