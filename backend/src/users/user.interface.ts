export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  provider: 'google' | 'github' | 'local';
  providerId: string;
  password?: string;
  passwordResetToken?: string;
  createdAt: string;
}
