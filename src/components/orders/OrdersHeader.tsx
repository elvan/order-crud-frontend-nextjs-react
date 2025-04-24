import React from 'react';
import Link from 'next/link';
import { Plus, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface OrdersHeaderProps {
  onExport: () => void;
  exportLoading: boolean;
}

export function OrdersHeader({ onExport, exportLoading }: OrdersHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Orders</h1>
        <p className="text-muted-foreground mt-1">
          Manage your orders and their products
        </p>
      </div>
      <div className="flex space-x-2 self-end sm:self-auto">
        <Button 
          variant="outline" 
          onClick={onExport} 
          disabled={exportLoading}
          className="h-10"
        >
          <Download className="mr-2 h-4 w-4" />
          {exportLoading ? 'Exporting...' : 'Export Excel'}
        </Button>
        <Link href="/orders/new" passHref>
          <Button className="h-10">
            <Plus className="mr-2 h-4 w-4" />
            New Order
          </Button>
        </Link>
      </div>
    </div>
  );
}
