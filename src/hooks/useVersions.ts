import { useEffect, useState } from 'react';
import type * as Y from 'yjs';
import { listVersions, versionsArray, type Version } from '@/lib/versions';

export function useVersions(doc: Y.Doc): Version[] {
  const [versions, setVersions] = useState<Version[]>(() => listVersions(doc));
  useEffect(() => {
    const arr = versionsArray(doc);
    const update = () => setVersions(listVersions(doc));
    update();
    arr.observe(update);
    return () => arr.unobserve(update);
  }, [doc]);
  return versions;
}
