import Nav from '@/components/Nav';
import { requireAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { user } = await requireAdmin();
  return (
    <div className="shell">
      <Nav email={user.email ?? ''} />
      <div className="content">{children}</div>
    </div>
  );
}
