import React, { useState } from 'react';
import { Search, CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Calendar } from '@/components/ui/calendar';
import { OrderSearchParams } from '@/types/order';

interface OrderSearchFilterProps {
  onSearch: (params: OrderSearchParams) => void;
  onFilter: (params: OrderSearchParams) => void;
}

export function OrderSearchFilter({ onSearch, onFilter }: OrderSearchFilterProps) {
  const [orderNumber, setOrderNumber] = useState('');
  const [dateRange, setDateRange] = useState<{
    from: Date | undefined;
    to: Date | undefined;
  }>({
    from: undefined,
    to: undefined,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (orderNumber.trim()) {
      onSearch({ order_no: orderNumber.trim() });
    }
  };

  const handleDateFilter = () => {
    if (dateRange.from && dateRange.to) {
      onFilter({
        start_date: format(dateRange.from, 'yyyy-MM-dd'),
        end_date: format(dateRange.to, 'yyyy-MM-dd'),
      });
    }
  };

  return (
    <div className="space-y-4 md:space-y-0 md:flex md:justify-between md:items-center">
      <form onSubmit={handleSearch} className="flex items-center space-x-2">
        <Input
          type="text"
          placeholder="Search by order number..."
          value={orderNumber}
          onChange={(e) => setOrderNumber(e.target.value)}
          className="w-full md:w-72"
        />
        <Button type="submit" size="icon">
          <Search className="h-4 w-4" />
          <span className="sr-only">Search</span>
        </Button>
      </form>

      <div className="flex items-center space-x-2">
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="justify-start text-left font-normal flex items-center">
              <CalendarIcon className="mr-2 h-4 w-4" />
              {dateRange.from ? (
                dateRange.to ? (
                  <>
                    {format(dateRange.from, 'LLL dd, y')} - {format(dateRange.to, 'LLL dd, y')}
                  </>
                ) : (
                  format(dateRange.from, 'LLL dd, y')
                )
              ) : (
                'Filter by date range'
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="end">
            <Calendar
              initialFocus
              mode="range"
              defaultMonth={dateRange.from}
              selected={dateRange}
              onSelect={(range) => {
                setDateRange({
                  from: range?.from,
                  to: range?.to,
                });
              }}
              numberOfMonths={2}
              footer={
                <div className="p-2 border-t">
                  <Button 
                    size="sm" 
                    onClick={handleDateFilter}
                    disabled={!dateRange.from || !dateRange.to}
                    className="w-full"
                  >
                    Apply Filter
                  </Button>
                </div>
              }
            />
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
}
