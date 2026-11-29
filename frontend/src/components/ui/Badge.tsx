import { HTMLAttributes, forwardRef } from 'react';
import { cn, getCategoryColor, getStatusColor } from '../../utils/helpers';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'category' | 'status';
  value?: string;
}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = 'default', value, children, ...props }, ref) => {
    let colorClass = 'bg-gray-100 text-gray-800';

    if (variant === 'category' && value) {
      colorClass = getCategoryColor(value);
    } else if (variant === 'status' && value) {
      colorClass = getStatusColor(value);
    }

    return (
      <span
        ref={ref}
        className={cn('inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium', colorClass, className)}
        {...props}
      >
        {children}
      </span>
    );
  }
);

Badge.displayName = 'Badge';