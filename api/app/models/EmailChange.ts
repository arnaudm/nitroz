import { Model } from '@igojs/db';

export interface EmailChangeRow {
  id: number;
  user_id: number;
  new_email: string;
  token_hash: string;
  expires_at: Date;
  used_at: Date | null;
  created_at: Date;
}

class EmailChange extends Model<EmailChangeRow>({
  table: 'email_changes',
  columns: ['id', 'user_id', 'new_email', 'token_hash', 'expires_at', 'used_at', 'created_at'],
}) {}

export default EmailChange;
