import { Link, useLocation } from 'react-router-dom';
import { Category } from '../../types/product';
import { cn } from '../../utils/helpers';

interface CategoryNavProps {
  categories: Category[];
  className?: string;
}

export function CategoryNav({ categories, className }: CategoryNavProps) {
  const location = useLocation();

  return (
    <nav aria-label="Product categories" className={cn('flex flex-wrap gap-2', className)}>
      <Link
        to="/products"
        className={cn(
          'px-4 py-2 rounded-full text-sm font-medium transition-colors',
          location.pathname === '/products'
            ? 'bg-primary-600 text-white'
            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
        )}
      >
        All Products
      </Link>
      {categories.map((category) => {
        const categoryPath = `/products/category/${encodeURIComponent(category.name)}`;
        return (
          <Link
            key={category.slug}
            to={categoryPath}
            className={cn(
              'px-4 py-2 rounded-full text-sm font-medium transition-colors capitalize',
              location.pathname === categoryPath
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            )}
          >
            {category.name}
          </Link>
        );
      })}
    </nav>
  );
}