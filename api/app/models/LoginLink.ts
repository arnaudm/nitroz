import { Model } from '@igojs/db';

// Le jeton et le code ne sont jamais stockés en clair : seulement leur SHA-256.
export interface LoginLinkRow {
  id: number;
  user_id: number;
  token_hash: string;
  code_hash: string;
  code_attempts: number;
  expires_at: Date;
  used_at: Date | null;
  created_at: Date;
}

class LoginLink extends Model<LoginLinkRow>({
  table: 'login_links',
  columns: [
    'id',
    'user_id',
    'token_hash',
    'code_hash',
    'code_attempts',
    'expires_at',
    'used_at',
    'created_at',
  ],
}) {}

export default LoginLink;
