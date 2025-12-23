import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  variant?: 'default' | 'success' | 'warning' | 'destructive';
  className?: string;
}

const variantStyles = {
  default: {
    icon: 'bg-primary/10 text-primary',
    gradient: 'from-primary/5 to-transparent',
  },
  success: {
    icon: 'bg-success/10 text-success',
    gradient: 'from-success/5 to-transparent',
  },
  warning: {
    icon: 'bg-warning/10 text-warning',
    gradient: 'from-warning/5 to-transparent',
  },
  destructive: {
    icon: 'bg-destructive/10 text-destructive',
    gradient: 'from-destructive/5 to-transparent',
  },
};

export const StatCard = ({
  title,
  value,
  icon: Icon,
  trend,
  variant = 'default',
  className,
}: StatCardProps) => {
  const styles = variantStyles[variant];

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-xl bg-card border border-border p-4 sm:p-6 shadow-card transition-all duration-300 hover:shadow-card-hover animate-slide-up',
        className
      )}
    >
      {/* Background Gradient */}
      <div
        className={cn(
          'absolute inset-0 bg-gradient-to-br opacity-50',
          styles.gradient
        )}
      />

      <div className="relative z-10">
        <div className="flex items-center justify-between">
          <div className={cn('rounded-lg p-2.5', styles.icon)}>
            <Icon className="h-5 w-5" />
          </div>
          {trend && (
            <span
              className={cn(
                'text-xs font-medium px-2 py-1 rounded-full',
                trend.isPositive
                  ? 'bg-success/10 text-success'
                  : 'bg-destructive/10 text-destructive'
              )}
            >
              {trend.isPositive ? '+' : ''}{trend.value}%
            </span>
          )}
        </div>

        <div className="mt-3 sm:mt-4">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className="mt-1 text-xl sm:text-2xl font-bold text-foreground font-mono">
            {typeof value === 'number' 
              ? value.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 })
              : value
            }
          </p>
        </div>
      </div>
    </div>
  );
};
