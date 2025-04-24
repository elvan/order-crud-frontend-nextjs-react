import React from 'react';

export function OrderLoadingState() {
  return (
    <div className="h-72 flex items-center justify-center bg-muted/20 rounded-lg border border-border/50">
      <div className="flex flex-col items-center">
        <div className="relative h-12 w-12">
          <div className="absolute inset-0 rounded-full border-t-2 border-primary animate-spin"></div>
          <div className="absolute inset-1 rounded-full border-2 border-muted"></div>
        </div>
        <p className="mt-4 text-muted-foreground font-medium">Loading orders...</p>
      </div>
    </div>
  );
}
