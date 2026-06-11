'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Brain, Database, Cpu, BarChart3, Home } from 'lucide-react';

const navItems = [
  { href: '/', label: '首页', icon: Home },
  { href: '/data', label: '数据探索', icon: Database },
  { href: '/model', label: '模型训练', icon: Cpu },
  { href: '/visualization', label: '可视化', icon: Brain },
  { href: '/results', label: '成果', icon: BarChart3 },
];

export function NavBar() {
  const pathname = usePathname();

  return (
    <nav className="fixed top-0 z-50 w-full border-b border-border/40 bg-deep-bg/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-neon-green/10 ring-1 ring-neon-green/20 group-hover:bg-neon-green/15 transition-colors">
            <Brain className="h-5 w-5 text-neon-green" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-white">
              Neuro<span className="text-neon-green">Sim</span>
            </span>
          </div>
        </Link>

        <div className="hidden md:flex items-center gap-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-200',
                  isActive
                    ? 'bg-neon-green/10 text-neon-green ring-1 ring-neon-green/20'
                    : 'text-muted-foreground hover:text-white hover:bg-white/5'
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-neon-green/10 px-3 py-1 text-xs font-medium text-neon-green ring-1 ring-neon-green/20">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-neon-green opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-neon-green"></span>
            </span>
            v1.0 Beta
          </span>
        </div>

        {/* Mobile nav */}
        <div className="md:hidden flex items-center gap-0.5">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center justify-center h-9 w-9 rounded-lg transition-all',
                  isActive
                    ? 'bg-neon-green/10 text-neon-green'
                    : 'text-muted-foreground hover:text-white'
                )}
              >
                <Icon className="h-4 w-4" />
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}