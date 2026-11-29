import { useForm } from 'react-hook-form';
import { Search, X } from 'lucide-react';
import { Button } from '../ui/Button';
import { cn } from '../../utils/helpers';

interface SearchBarProps {
  onSearch: (query: string) => void;
  placeholder?: string;
  initialValue?: string;
  className?: string;
}

export function SearchBar({ onSearch, placeholder = 'Search products...', initialValue = '', className }: SearchBarProps) {
  const form = useForm<{ query: string }>({
    defaultValues: { query: initialValue },
  });

  const handleSubmit = (data: { query: string }) => {
    const trimmed = data.query.trim();
    if (trimmed) {
      onSearch(trimmed);
    }
  };

  const handleClear = () => {
    form.reset({ query: '' });
    onSearch('');
  };

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} className={cn('flex gap-2 w-full max-w-xl', className)}>
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" aria-hidden="true" />
        <input
          type="search"
          placeholder={placeholder}
          className="w-full pl-10 pr-10 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-base"
          {...form.register('query')}
          aria-label="Search products"
        />
        {form.watch('query') && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
            aria-label="Clear search"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>
      <Button type="submit" size="lg" className="hidden sm:inline-flex">
        Search
      </Button>
      <Button type="submit" size="lg" className="sm:hidden p-3">
        <Search className="h-5 w-5" />
      </Button>
    </form>
  );
}