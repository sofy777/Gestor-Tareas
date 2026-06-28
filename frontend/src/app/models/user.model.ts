export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  provider: 'google' | 'github';
  providerId: string;
  createdAt: string;
}
