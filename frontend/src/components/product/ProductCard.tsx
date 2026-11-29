import { Link } from 'react-router-dom';
import { Star, ShoppingBag } from 'lucide-react';
import { Card, CardContent, CardFooter } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Product } from '../../types/product';
import { formatPrice, getStarArray, truncate, cn } from '../../utils/helpers';

interface ProductCardProps {
  product: Product;
  variant?: 'default' | 'featured' | 'compact';
  onEnquire?: (product: Product) => void;
}

export function ProductCard({ product, variant = 'default', onEnquire }: ProductCardProps) {
  const stars = getStarArray(product.rating.rate);

  const renderStars = () => (
    <div className="flex items-center gap-0.5" aria-label={`${product.rating.rate} out of 5 stars`}>
      {stars.map((star, i) => (
        <Star
          key={i}
          className={cn(
            'h-4 w-4',
            star === 'full' ? 'fill-yellow-400 text-yellow-400' :
            star === 'half' ? 'fill-yellow-400 text-yellow-400' :
            'text-gray-300'
          )}
          aria-hidden="true"
        />
      ))}
      <span className="text-sm text-gray-600 ml-1">({product.rating.count})</span>
    </div>
  );

  if (variant === 'compact') {
    return (
      <Link to={`/products/${product.id}`} className="flex gap-4 p-3 hover:bg-gray-50 rounded-lg transition-colors">
        <img
          src={product.image}
          alt={product.title}
          className="w-16 h-16 object-contain bg-gray-50 rounded-lg flex-shrink-0"
          loading="lazy"
        />
        <div className="flex-1 min-w-0">
          <h4 className="font-medium text-gray-900 truncate">{product.title}</h4>
          <p className="text-sm text-primary-600 font-semibold">{formatPrice(product.price)}</p>
          {renderStars()}
        </div>
      </Link>
    );
  }

  return (
    <Card className="h-full flex flex-col group">
      <div className="relative aspect-square overflow-hidden bg-gray-50">
        <Link to={`/products/${product.id}`}>
          <img
            src={product.image}
            alt={product.title}
            className="w-full h-full object-contain p-4 transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
        </Link>
        {variant === 'featured' && (
          <div className="absolute top-2 right-2">
            <Badge className="bg-yellow-500 text-white px-2 py-1">
              <Star className="h-3 w-3 mr-1 fill-current" aria-hidden="true" />
              Top Rated
            </Badge>
          </div>
        )}
      </div>

      <CardContent className="flex-1 flex flex-col p-4">
        <div className="flex items-center justify-between mb-2">
          <Badge variant="category" value={product.category} className="text-xs capitalize">
            {product.category}
          </Badge>
        </div>

        <Link to={`/products/${product.id}`}>
          <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-primary-600 transition-colors">
            {product.title}
          </h3>
        </Link>

        <p className="text-sm text-gray-600 line-clamp-2 mb-3 flex-1">
          {truncate(product.description, 120)}
        </p>

        <div className="flex items-center justify-between mb-4">
          <p className="text-xl font-bold text-primary-600">{formatPrice(product.price)}</p>
          {renderStars()}
        </div>
      </CardContent>

      <CardFooter className="pt-0 border-t border-gray-100">
        <div className="flex gap-2 w-full">
          <Link to={`/products/${product.id}`}>
            <Button variant="secondary" className="flex-1" size="sm">
              View Details
            </Button>
          </Link>
          <Button
            size="sm"
            onClick={() => onEnquire?.(product)}
            aria-label={`Enquire about ${product.title}`}
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}