export interface CollabUser {
  name: string;
  color: string;
}

export const USERS: Record<'a' | 'b', CollabUser> = {
  a: { name: 'Gabriel', color: '#6366f1' },
  b: { name: 'Marina', color: '#ec4899' },
};

export const initials = (name: string) =>
  name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
