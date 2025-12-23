import { Link } from 'react-router-dom';
import { Transaction } from '@/types';
import { Badge } from '@/components/common/Badge';
import { ArrowDownLeft, ArrowUpRight, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface RecentTransactionsProps {
  transactions: Transaction[];
}

export const RecentTransactions = ({ transactions }: RecentTransactionsProps) => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="rounded-xl border border-border bg-card shadow-card animate-slide-up">
      <div className="flex items-center justify-between p-6 border-b border-border">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Recent Transactions</h3>
          <p className="text-sm text-muted-foreground">Latest financial activities</p>
        </div>
        <Button variant="ghost" size="sm" asChild>
          <Link to="/transactions" className="text-primary hover:text-primary/80">
            View all
            <ArrowRight className="ml-1 h-4 w-4" />
          </Link>
        </Button>
      </div>

      <div className="divide-y divide-border">
        {transactions.slice(0, 5).map((transaction, index) => (
          <div
            key={transaction.id}
            className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 hover:bg-muted/30 transition-colors animate-fade-in"
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <div className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0">
              <div
                className={cn(
                  'flex h-10 w-10 items-center justify-center rounded-full flex-shrink-0',
                  transaction.type === 'IN'
                    ? 'bg-success/10'
                    : 'bg-destructive/10'
                )}
              >
                {transaction.type === 'IN' ? (
                  <ArrowDownLeft className="h-5 w-5 text-success" />
                ) : (
                  <ArrowUpRight className="h-5 w-5 text-destructive" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-medium text-foreground truncate">{transaction.personName}</p>
                <p className="text-sm text-muted-foreground">
                  {formatDate(transaction.date)} at {transaction.time}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-4 w-full sm:w-auto justify-between sm:justify-end">
              <Badge variant={transaction.type === 'IN' ? 'success' : 'destructive'} className="flex-shrink-0">
                {transaction.type}
              </Badge>
              <span
                className={cn(
                  'font-mono font-semibold text-sm sm:text-base',
                  transaction.type === 'IN' ? 'text-success' : 'text-destructive'
                )}
              >
                {transaction.type === 'IN' ? '+' : '-'}{formatCurrency(transaction.amount)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
