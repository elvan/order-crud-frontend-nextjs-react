import React, { useState, useEffect } from 'react';
import { Search, CalendarIcon, X } from 'lucide-react';
import { format, isAfter, isBefore, addDays, subDays, parseISO } from 'date-fns';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Calendar } from '@/components/ui/calendar';
import { OrderSearchParams } from '@/types/order';
import { cn } from '@/lib/utils';

interface OrderSearchFilterProps {
  onSearch: (params: OrderSearchParams) => void;
  onFilter: (params: OrderSearchParams) => void;
  initialValues?: {
    start_date?: string;
    end_date?: string;
  };
}

export function OrderSearchFilter({ onSearch, onFilter, initialValues }: OrderSearchFilterProps) {
  const [orderNumber, setOrderNumber] = useState('');
  // Default dates - 30 days ago and today
  const today = new Date();
  const thirtyDaysAgo = subDays(today, 30);

  const [dateRange, setDateRange] = useState<{
    from: Date | undefined;
    to: Date | undefined;
  }>({
    from: undefined,
    to: undefined,
  });

  // Separate months for each calendar
  const [leftMonth, setLeftMonth] = useState<Date>(thirtyDaysAgo);
  const [rightMonth, setRightMonth] = useState<Date>(today);

  // Initialize from URL parameters if available
  useEffect(() => {
    if (initialValues?.start_date && initialValues?.end_date) {
      try {
        const fromDate = parseISO(initialValues.start_date);
        const toDate = parseISO(initialValues.end_date);
        
        setDateRange({
          from: fromDate,
          to: toDate
        });
        
        // Also set the calendar months to show these dates
        setLeftMonth(fromDate);
        setRightMonth(toDate);
      } catch (error) {
        console.error('Error parsing dates from URL', error);
      }
    }
  }, [initialValues]);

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
            <Button 
              variant="outline" 
              className={cn(
                "justify-start text-left font-normal flex items-center",
                (dateRange.from && dateRange.to) && "bg-primary/10 border-primary/20"
              )}
            >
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
          <PopoverContent className="w-auto p-0" align="end" sideOffset={5}>
            <div className="p-2 border-b flex justify-between items-center">
              <span className="text-sm font-medium">
                {dateRange.from ? (
                  <span className="text-primary">Start: {format(dateRange.from, 'MMM dd, yyyy')}</span>
                ) : (
                  'Select start date'
                )}
                {' — '}
                {dateRange.to ? (
                  <span className="text-primary">End: {format(dateRange.to, 'MMM dd, yyyy')}</span>
                ) : (
                  'Select end date'
                )}
              </span>
              {(dateRange.from || dateRange.to) && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => {
                    setDateRange({ from: undefined, to: undefined });
                    // Reset calendar views when clearing
                    setLeftMonth(thirtyDaysAgo);
                    setRightMonth(today);
                  }}
                  className="h-8 px-2"
                >
                  <X className="h-4 w-4" />
                  <span className="sr-only">Clear</span>
                </Button>
              )}
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              {/* Left Calendar */}
              <div className="border-r sm:border-r-0">
                <Calendar
                  mode="single"
                  month={leftMonth}
                  onMonthChange={setLeftMonth}
                  selected={dateRange.from ? new Date(dateRange.from) : undefined}
                  onSelect={(date) => {
                    if (!date) return;
                    
                    // If we already have an end date and the new start date is after it,
                    // clear the end date
                    const newTo = dateRange.to && isAfter(date, dateRange.to) 
                      ? undefined 
                      : dateRange.to;
                    
                    setDateRange({
                      from: date,
                      to: newTo
                    });
                  }}
                  disabled={(date) => dateRange.to ? isAfter(date, dateRange.to) : false}
                  numberOfMonths={1}
                  className="p-0"
                />
              </div>
              
              {/* Right Calendar */}
              <div>
                <Calendar
                  mode="single"
                  month={rightMonth}
                  onMonthChange={setRightMonth}
                  selected={dateRange.to ? new Date(dateRange.to) : undefined}
                  onSelect={(date) => {
                    if (!date) return;
                    
                    // If we already have a start date and the new end date is before it,
                    // update the start date to this new date and set the end date to the old start date
                    if (dateRange.from && isBefore(date, dateRange.from)) {
                      setDateRange({
                        from: date,
                        to: dateRange.from
                      });
                    } else {
                      setDateRange({
                        from: dateRange.from,
                        to: date
                      });
                    }
                  }}
                  disabled={(date) => dateRange.from ? isBefore(date, dateRange.from) : false}
                  numberOfMonths={1}
                  className="p-0"
                />
              </div>
            </div>
          </PopoverContent>
        </Popover>
        
        <Button
          size="sm"
          onClick={handleDateFilter}
          disabled={!dateRange.from || !dateRange.to}
          className="h-10"
        >
          Apply Filter
        </Button>
      </div>
    </div>
  );
}
