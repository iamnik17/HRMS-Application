'use client';
import { useAuth } from '@/lib/auth';
import { useRouter } from 'next/navigation';

export default function BottomNav() {
  const { user } = useAuth();
  const router = useRouter();

  if (!user) return null;

  const menuItems = [
    { href: '/dashboard', label: 'Dashboard', icon: '📊' },
    { href: '/projects', label: 'Projects', icon: '📁' },
    { href: '/tasks', label: 'Tasks', icon: '✅' },
    { href: '/timesheet', label: 'Timesheet', icon: '⏰' },
    { href: '/leave', label: 'Leave', icon: '🏖️' },
  ];

  return (
    <div className="d-lg-none fixed-bottom bg-dark">
      <div className="d-flex justify-content-around py-2">
        {menuItems.map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="text-white text-decoration-none text-center flex-fill"
            style={{ fontSize: '12px' }}
          >
            <div style={{ fontSize: '20px' }}>{item.icon}</div>
            <div>{item.label}</div>
          </a>
        ))}
      </div>
    </div>
  );
}