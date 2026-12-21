import { forwardRef } from 'react';
import { useWebsites } from '@/hooks/useWebsites';
import { cn } from '@/lib/utils';

export const WebsiteSelect = forwardRef(function WebsiteSelect(
  {
    activeOnly = false,
    includeAllOption = false,
    allLabel = 'All websites',
    placeholder = 'Select website',
    className,
    disabled,
    ...props
  },
  ref,
) {
  const { data: websites = [], isLoading } = useWebsites({ activeOnly });

  return (
    <select
      ref={ref}
      disabled={disabled || isLoading}
      className={cn(
        'flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...props}
    >
      {includeAllOption ? (
        <option value="">{isLoading ? 'Loading...' : allLabel}</option>
      ) : (
        <option value="">{isLoading ? 'Loading websites...' : placeholder}</option>
      )}
      {websites.map((site) => (
        <option key={site.id} value={site.id}>
          {site.name}
          {!site.isActive ? ' (Inactive)' : ''}
        </option>
      ))}
    </select>
  );
});
