import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

import {
  Select,
  SelectContent,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select';

interface SessionSelectFieldProps {
  icon: LucideIcon;
  label: string;
  value: string;
  displayValue?: string;
  placeholder: string;
  disabled?: boolean;
  error?: string;
  onValueChange: (value: string) => void;
  children: ReactNode;
}

export function SessionSelectField({
  icon: Icon,
  label,
  value,
  displayValue,
  placeholder,
  disabled,
  error,
  onValueChange,
  children,
}: SessionSelectFieldProps) {
  return (
    <div className="space-y-1.5">
      <label className="flex items-center gap-1.5 text-sm font-medium text-foreground">
        <Icon className="size-4 text-muted-foreground" />
        {label}
      </label>
      <Select
        value={value}
        onValueChange={(val) => onValueChange(val ?? '')}
        disabled={disabled}
      >
        <SelectTrigger className="w-full">
          <SelectValue placeholder={placeholder}>
            {displayValue || placeholder}
          </SelectValue>
        </SelectTrigger>
        <SelectContent className="w-full min-w-(--anchor-width)">
          {children}
        </SelectContent>
      </Select>
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}