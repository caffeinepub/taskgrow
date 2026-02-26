import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useAllUsers } from '../../hooks/useQueries';
import { Search, User } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export default function UserManagementPanel() {
  const { data: users, isLoading } = useAllUsers();
  const [search, setSearch] = useState('');

  const filtered = users?.filter(
    (u) =>
      u.username.toLowerCase().includes(search.toLowerCase()) ||
      u.principal.toString().toLowerCase().includes(search.toLowerCase())
  ) ?? [];

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search by name or principal..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full rounded-xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          <User className="w-8 h-8 mx-auto mb-2 opacity-40" />
          <p className="text-sm">{search ? 'No users match your search' : 'No users registered yet'}</p>
        </div>
      ) : (
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground">{filtered.length} user{filtered.length !== 1 ? 's' : ''}</p>
          {filtered.map((user) => (
            <Card key={user.principal.toString()} className="border-border/60">
              <CardContent className="p-3 flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <User className="w-4 h-4 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold text-sm truncate">{user.username}</p>
                    <span className="text-xs bg-secondary px-2 py-0.5 rounded-full shrink-0">
                      Level {user.level.toString()}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground font-mono truncate">
                    {user.principal.toString().slice(0, 20)}...
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Joined: {new Date(Number(user.registrationTime) / 1_000_000).toLocaleDateString('en-IN')}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
