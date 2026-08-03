import type { User } from '../models/user.model';

export interface UserLoggedInDetail {
  user: User;
}

export interface UserRegisteredDetail {
  user: User;
}

export interface UserLoggedOutDetail {
  userId: string;
}

export interface ProfileUpdatedDetail {
  user: User;
}

export interface NavigateDetail {
  path: string;
  replace?: boolean;
}
