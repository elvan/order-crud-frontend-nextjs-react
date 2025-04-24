import React from 'react';
import { AlertTriangle } from 'lucide-react';

interface OrderErrorStateProps {
  message: string;
}

export function OrderErrorState({ message }: OrderErrorStateProps) {
  return (
    <div className="bg-destructive/10 text-destructive p-6 rounded-lg border border-destructive/20 mb-6">
      <div className="flex items-center gap-3">
        <AlertTriangle className="h-5 w-5" />
        <h3 className="text-lg font-medium">Error</h3>
      </div>
      <p className="mt-2 text-destructive/90">{message}</p>
    </div>
  );
}
