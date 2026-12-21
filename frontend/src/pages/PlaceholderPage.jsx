import { useAuth } from '@/context/AuthContext';

export function PlaceholderPage({ title }) {
  const { user } = useAuth();

  return (
    <div className="space-y-1">
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      <p className="text-sm text-muted-foreground">
        Signed in as {user?.name} ({user?.role}). This module will be implemented next.
      </p>
    </div>
  );
}
