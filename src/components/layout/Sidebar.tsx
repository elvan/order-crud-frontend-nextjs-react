'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Package, ShoppingCart } from 'lucide-react';

interface SidebarProps {
  className?: string;
}

export function Sidebar({ className }: SidebarProps) {
  const pathname = usePathname();

  const menuItems = [
    {
      title: 'Orders',
      href: '/orders',
      icon: ShoppingCart,
      active: pathname === '/orders' || pathname.startsWith('/orders/'),
    },
    // Add more menu items as needed
  ];

  return (
    <div className={`bg-sidebar text-sidebar-foreground h-full min-h-screen w-64 py-4 px-3 ${className}`}>
      <div className="px-3 py-2">
        <h2 className="text-xl font-bold mb-1 text-sidebar-foreground">Order CRUD</h2>
        <p className="text-sm text-sidebar-foreground/70">Manage your orders</p>
      </div>
      
      <nav className="mt-6 space-y-1">
        {menuItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center px-3 py-2 rounded-md transition-colors ${
              item.active 
                ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                : 'text-sidebar-foreground hover:bg-sidebar-accent/50'
            }`}
          >
            {React.createElement(item.icon, {
              className: 'mr-3 h-5 w-5',
              'aria-hidden': true,
            })}
            {item.title}
          </Link>
        ))}
      </nav>
    </div>
  );
}
