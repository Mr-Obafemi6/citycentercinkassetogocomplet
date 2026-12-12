import { useEffect } from 'react';

// Empêche l'indexation des pages privées (connexion, administration).
export default function NoIndex() {
  useEffect(() => {
    const meta = document.createElement('meta');
    meta.setAttribute('name', 'robots');
    meta.setAttribute('content', 'noindex, nofollow');
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);

  return null;
}
