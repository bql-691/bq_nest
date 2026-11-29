import type { UserProfileReadModel } from '../read_models/user_profile_read_model.js';

export type LoginResult = {
  accessToken: string;
  refreshToken: string;
  user: UserProfileReadModel;
};
