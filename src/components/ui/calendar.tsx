
"use client"

import * as React from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { DayPicker, DropdownProps, CaptionProps, useDayPicker, useNavigation } from "react-day-picker"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select"
import { ScrollArea } from "./scroll-area"
import { format } from "date-fns"

export type CalendarProps = React.ComponentProps<typeof DayPicker>

function CustomCaption({ displayMonth }: CaptionProps) {
  const {
    goToMonth,
    nextMonth,
    previousMonth,
    currentMonth,
    totalMonths,
    startMonth,
    endMonth
  } = useNavigation();
  const { fromYear, fromMonth, fromDate, toYear, toMonth, toDate } = useDayPicker();

  const handleMonthChange = (value: string) => {
    const [year, month] = value.split("-").map(Number);
    const newDate = new Date(year, month);
    goToMonth(newDate);
  }

  const handleYearChange = (value: string) => {
    const newDate = new Date(Number(value), displayMonth.getMonth());
    goToMonth(newDate);
  }

  const getYears = () => {
    const years = [];
    const start = fromYear || (startMonth?.getFullYear() ?? 1900);
    const end = toYear || (endMonth?.getFullYear() ?? new Date().getFullYear());
    for(let i = start; i <= end; i++) {
        years.push(i);
    }
    return years;
  }

  const getMonths = (year: number) => {
    const months = [];
    const start = (fromMonth && year === fromYear) ? fromMonth.getMonth() : 0;
    const end = (toMonth && year === toYear) ? toMonth.getMonth() : 11;
     for(let i = start; i <= end; i++) {
        months.push(new Date(year, i, 1));
    }
    return months;
  }


  return (
    <div className="flex justify-center items-center gap-2 mb-2">
      <button
        disabled={!previousMonth}
        onClick={() => previousMonth && goToMonth(previousMonth)}
        className={cn(buttonVariants({ variant: "outline" }), "h-7 w-7 p-0")}
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      <Select
        value={`${displayMonth.getFullYear()}-${displayMonth.getMonth()}`}
        onValueChange={handleMonthChange}
      >
        <SelectTrigger className="h-7 w-[120px] text-sm">
          <SelectValue>
            {format(displayMonth, "MMM yyyy")}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
            <ScrollArea className="h-40">
            {getYears().map(year => (
                getMonths(year).map(month => (
                    <SelectItem
                        key={`${year}-${month.getMonth()}`}
                        value={`${year}-${month.getMonth()}`}
                    >
                         {format(month, "MMM yyyy")}
                    </SelectItem>
                ))
            ))}
            </ScrollArea>
        </SelectContent>
      </Select>
      
       <Select
        value={String(displayMonth.getFullYear())}
        onValueChange={handleYearChange}
      >
        <SelectTrigger className="h-7 w-[80px] text-sm">
          <SelectValue>
            {displayMonth.getFullYear()}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
            <ScrollArea className="h-40">
                {getYears().map(year => (
                    <SelectItem key={year} value={String(year)}>
                        {year}
                    </SelectItem>
                ))}
            </ScrollArea>
        </SelectContent>
      </Select>
      

      <button
        disabled={!nextMonth}
        onClick={() => nextMonth && goToMonth(nextMonth)}
        className={cn(buttonVariants({ variant: "outline" }), "h-7 w-7 p-0")}
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  )
}

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  ...props
}: CalendarProps) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn("p-3", className)}
      classNames={{
        months: "flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0",
        month: "space-y-4",
        caption: "flex justify-center pt-1 relative items-center",
        caption_label: "text-sm font-medium",
        nav: "space-x-1 flex items-center",
        nav_button: cn(
          buttonVariants({ variant: "outline" }),
          "h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100"
        ),
        nav_button_previous: "absolute left-1",
        nav_button_next: "absolute right-1",
        table: "w-full border-collapse space-y-1",
        head_row: "flex",
        head_cell:
          "text-muted-foreground rounded-md w-9 font-normal text-[0.8rem]",
        row: "flex w-full mt-2",
        cell: "h-9 w-9 text-center text-sm p-0 relative [&:has([aria-selected].day-range-end)]:rounded-r-md [&:has([aria-selected].day-outside)]:bg-accent/50 [&:has([aria-selected])]:bg-accent first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md focus-within:relative focus-within:z-20",
        day: cn(
          buttonVariants({ variant: "ghost" }),
          "h-9 w-9 p-0 font-normal aria-selected:opacity-100"
        ),
        day_range_end: "day-range-end",
        day_selected:
          "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground",
        day_today: "bg-accent text-accent-foreground",
        day_outside:
          "day-outside text-muted-foreground aria-selected:bg-accent/50 aria-selected:text-muted-foreground",
        day_disabled: "text-muted-foreground opacity-50",
        day_range_middle:
          "aria-selected:bg-accent aria-selected:text-accent-foreground",
        day_hidden: "invisible",
        ...classNames,
      }}
      components={{
        Caption: (props.captionLayout === 'dropdown-buttons' ? CustomCaption : undefined),
        IconLeft: ({ className, ...props }) => (
          <ChevronLeft className={cn("h-4 w-4", className)} {...props} />
        ),
        IconRight: ({ className, ...props }) => (
          <ChevronRight className={cn("h-4 w-4", className)} {...props} />
        ),
        
      }}
      {...props}
    />
  )
}
Calendar.displayName = "Calendar"

export { Calendar }

    
