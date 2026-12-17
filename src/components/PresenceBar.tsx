import { useEffect, useState } from 'react';
import type { Awareness } from 'y-protocols/awareness';
import type { CollabUser } from '@/lib/users';
import { initials } from '@/lib/users';

function usePresence(awareness: Awareness): CollabUser[] {
  const [users, setUsers] = useState<CollabUser[]>([]);
  useEffect(() => {
    const read = () => {
      const seen = new Map<string, CollabUser>();
      awareness.getStates().forEach((state) => {
        const u = (state as { user?: CollabUser }).user;
        if (u?.name) seen.set(u.name, u);
      });
      setUsers([...seen.values()]);
    };
    read();
    awareness.on('change', read);
    return () => awareness.off('change', read);
  }, [awareness]);
  return users;
}

export function PresenceBar({ awareness }: { awareness: Awareness }) {
  const users = usePresence(awareness);
  return (
    <div className="flex items-center gap-2">
      <div className="flex -space-x-2">
        {users.map((u) => (
          <span
            key={u.name}
            title={u.name}
            className="grid size-7 place-items-center rounded-full text-[11px] font-semibold text-white ring-2 ring-background"
            style={{ background: u.color }}
          >
            {initials(u.name)}
          </span>
        ))}
      </div>
      <span className="text-xs text-muted-foreground">
        {users.length} {users.length === 1 ? 'pessoa' : 'pessoas'}
      </span>
    </div>
  );
}
