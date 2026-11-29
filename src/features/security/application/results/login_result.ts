import type { UserProfileReadModel } from '../read_models/user_profile_read_model.js';

export type LoginResult = {
  token: string;
  user: UserProfileReadModel;
};
