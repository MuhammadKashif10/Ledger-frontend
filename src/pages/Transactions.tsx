import { useState, useEffect, useCallback } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { DataTable } from '@/components/common/DataTable';
import { Badge } from '@/components/common/Badge';
import { Modal } from '@/components/common/Modal';
import { TransactionForm } from '@/components/transactions/TransactionForm';
import { ImagePreviewModal } from '@/components/transactions/ImagePreviewModal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Transaction, Person } from '@/types';
import {
  Plus,
  Search,
  ArrowDownLeft,
  ArrowUpRight,
  Image as ImageIcon,
  Calendar,
  Filter,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { apiService } from '@/lib/api';

const Transactions = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [persons, setPersons] = useState<Person[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'IN' | 'OUT'>('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const { toast } = useToast();

  const filteredTransactions = transactions.filter((t) => {
    const matchesSearch =
      t.personName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.note?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = typeFilter === 'all' || t.type === typeFilter;
    return matchesSearch && matchesType;
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  // Fetch transactions from API
  const fetchTransactions = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await apiService.get<{ transactions: Transaction[]; pagination: any }>('/transactions');
      
      if (response.success && response.data?.transactions) {
        setTransactions(response.data.transactions);
      } else {
        toast({
          title: 'Error',
          description: response.error || 'Failed to load transactions',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Error fetching transactions:', error);
      toast({
        title: 'Error',
        description: 'Failed to load transactions',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  // Fetch persons from API
  const fetchPersons = useCallback(async () => {
    try {
      const response = await apiService.get<{ persons: Person[]; pagination: any }>('/persons');
      
      if (response.success && response.data?.persons) {
        setPersons(response.data.persons);
      } else {
        console.error('Failed to fetch persons:', response.error);
      }
    } catch (error) {
      console.error('Error fetching persons:', error);
    }
  }, []);

  // Fetch data on component mount
  useEffect(() => {
    fetchTransactions();
    fetchPersons();
  }, [fetchTransactions, fetchPersons]);

  const handleAddTransaction = async (data: Partial<Transaction> & { receiptFile?: File }) => {
    try {
      setIsSubmitting(true);

      // Create FormData for file upload
      const formData = new FormData();
      formData.append('personId', data.personId || '');
      formData.append('amount', (data.amount || 0).toString());
      formData.append('type', data.type || 'IN');
      formData.append('date', data.date || new Date().toISOString().split('T')[0]);
      formData.append('time', data.time || new Date().toTimeString().slice(0, 5));
      if (data.note) {
        formData.append('note', data.note);
      }
      if (data.receiptFile) {
        formData.append('receiptImage', data.receiptFile);
      }

      // Use api.post directly for FormData to ensure proper Content-Type handling
      const response = await apiService.post<{ transaction: Transaction }>('/transactions', formData);

      if (response.success && response.data?.transaction) {
        const newTransaction = response.data.transaction;
        setTransactions((prev) => [newTransaction, ...prev]);
        setIsAddModalOpen(false);
        toast({
          title: 'Transaction added',
          description: `${data.type} transaction of ${formatCurrency(data.amount || 0)} recorded for ${data.personName}.`,
        });
      } else {
        toast({
          title: 'Error',
          description: response.error || 'Failed to add transaction',
          variant: 'destructive',
        });
      }
    } catch (error: any) {
      console.error('Error adding transaction:', error);
      toast({
        title: 'Error',
        description: error?.error || 'Failed to add transaction',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Calculate summary
  const summary = filteredTransactions.reduce(
    (acc, t) => {
      if (t.type === 'IN') {
        acc.totalIn += t.amount;
      } else {
        acc.totalOut += t.amount;
      }
      return acc;
    },
    { totalIn: 0, totalOut: 0 }
  );

  const columns = [
    {
      key: 'date',
      header: 'Date & Time',
      render: (t: Transaction) => (
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-muted-foreground" />
          <div>
            <p className="font-medium text-foreground">{formatDate(t.date)}</p>
            <p className="text-xs text-muted-foreground">{t.time}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'person',
      header: 'Person',
      render: (t: Transaction) => (
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary font-medium text-sm">
            {t.personName.charAt(0)}
          </div>
          <span className="font-medium text-foreground">{t.personName}</span>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      render: (t: Transaction) => (
        <Badge variant={t.type === 'IN' ? 'success' : 'destructive'}>
          <span className="flex items-center gap-1">
            {t.type === 'IN' ? (
              <ArrowDownLeft className="h-3 w-3" />
            ) : (
              <ArrowUpRight className="h-3 w-3" />
            )}
            {t.type === 'IN' ? 'Received' : 'Transferred'}
          </span>
        </Badge>
      ),
    },
    {
      key: 'amount',
      header: 'Amount',
      render: (t: Transaction) => (
        <span
          className={cn(
            'font-mono font-semibold text-base',
            t.type === 'IN' ? 'text-success' : 'text-destructive'
          )}
        >
          {t.type === 'IN' ? '+' : '-'}{formatCurrency(t.amount)}
        </span>
      ),
    },
    {
      key: 'note',
      header: 'Note',
      render: (t: Transaction) => (
        <span className="text-muted-foreground text-sm truncate max-w-[200px] block">
          {t.note || '-'}
        </span>
      ),
    },
    {
      key: 'receipt',
      header: 'Receipt',
      render: (t: Transaction) =>
        t.receiptImage ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              setSelectedImage(t.receiptImage || null);
            }}
            className="flex items-center gap-1.5 text-primary hover:text-primary/80 transition-colors"
          >
            <ImageIcon className="h-4 w-4" />
            <span className="text-sm underline underline-offset-2">View</span>
          </button>
        ) : (
          <span className="text-muted-foreground text-sm">-</span>
        ),
    },
  ];

  return (
    <DashboardLayout title="Transactions">
      <div className="space-y-6">
        {/* Summary Cards */}
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          <div className="rounded-xl border border-border bg-card p-4 sm:p-5 shadow-card animate-slide-up">
            <div className="flex items-center justify-between">
              <div className="min-w-0 flex-1">
                <p className="text-sm text-muted-foreground">Total Received</p>
                <p className="text-xl sm:text-2xl font-bold text-success font-mono mt-1 truncate">
                  {formatCurrency(summary.totalIn)}
                </p>
              </div>
              <div className="p-2 sm:p-3 rounded-lg bg-success/10 flex-shrink-0 ml-2">
                <ArrowDownLeft className="h-5 w-5 sm:h-6 sm:w-6 text-success" />
              </div>
            </div>
          </div>
          <div className="rounded-xl border border-border bg-card p-4 sm:p-5 shadow-card animate-slide-up" style={{ animationDelay: '100ms' }}>
            <div className="flex items-center justify-between">
              <div className="min-w-0 flex-1">
                <p className="text-sm text-muted-foreground">Total Transferred</p>
                <p className="text-xl sm:text-2xl font-bold text-destructive font-mono mt-1 truncate">
                  {formatCurrency(summary.totalOut)}
                </p>
              </div>
              <div className="p-2 sm:p-3 rounded-lg bg-destructive/10 flex-shrink-0 ml-2">
                <ArrowUpRight className="h-5 w-5 sm:h-6 sm:w-6 text-destructive" />
              </div>
            </div>
          </div>
          <div className="rounded-xl border border-border bg-card p-4 sm:p-5 shadow-card animate-slide-up sm:col-span-2 md:col-span-1" style={{ animationDelay: '200ms' }}>
            <div className="flex items-center justify-between">
              <div className="min-w-0 flex-1">
                <p className="text-sm text-muted-foreground">Transactions</p>
                <p className="text-xl sm:text-2xl font-bold text-foreground font-mono mt-1 truncate">
                  {filteredTransactions.length}
                </p>
              </div>
              <div className="p-2 sm:p-3 rounded-lg bg-primary/10 flex-shrink-0 ml-2">
                <Filter className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search by person or note..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 bg-card border-border"
              />
            </div>
            <Select
              value={typeFilter}
              onValueChange={(value: 'all' | 'IN' | 'OUT') => setTypeFilter(value)}
            >
              <SelectTrigger className="w-full sm:w-40 bg-card border-border">
                <SelectValue placeholder="Filter type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="IN">
                  <span className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-success" />
                    Received
                  </span>
                </SelectItem>
                <SelectItem value="OUT">
                  <span className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-destructive" />
                    Transferred
                  </span>
                </SelectItem>
              </SelectContent>
            </Select>
            <Button
              onClick={() => setIsAddModalOpen(true)}
              className="gradient-primary text-primary-foreground shadow-glow hover:shadow-none transition-shadow w-full sm:w-auto"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Transaction
            </Button>
          </div>
        </div>

        {/* Transactions Table */}
        <DataTable
          data={filteredTransactions}
          columns={columns}
          emptyMessage="No transactions found"
        />
      </div>

      {/* Add Transaction Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add New Transaction"
        description="Record a new financial transaction."
        size="md"
      >
        <TransactionForm
          persons={persons}
          onSubmit={handleAddTransaction}
          onCancel={() => setIsAddModalOpen(false)}
          isLoading={isSubmitting}
        />
      </Modal>

      {/* Image Preview Modal */}
      <ImagePreviewModal
        isOpen={!!selectedImage}
        onClose={() => setSelectedImage(null)}
        imageUrl={selectedImage || ''}
        title="Receipt Image"
      />
    </DashboardLayout>
  );
};

export default Transactions;
