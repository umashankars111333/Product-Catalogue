import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Star, ShoppingBag, Truck, Shield, RotateCcw } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { EnquiryModal } from '../components/product/EnquiryModal';
import { useProductStore } from '../stores/product.store';
import { formatPrice, getStarArray, cn } from '../utils/helpers';

export function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const { currentProduct, isLoading, fetchProduct, setCurrentProduct } = useProductStore();
  const [showEnquiry, setShowEnquiry] = useState(false);

  useEffect(() => {
    if (id) {
      fetchProduct(parseInt(id, 10));
    }
    return () => setCurrentProduct(null);
  }, [id, fetchProduct, setCurrentProduct]);

  const product = currentProduct;

  if (isLoading && !product) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid lg:grid-cols-2 gap-8 animate-pulse">
            <div className="aspect-square bg-gray-200 rounded-xl" />
            <div className="space-y-4">
              <div className="h-6 bg-gray-200 rounded w-1/3" />
              <div className="h-4 bg-gray-200 rounded w-1/2" />
              <div className="h-10 bg-gray-200 rounded w-1/4" />
              <div className="h-32 bg-gray-200 rounded" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 text-center">
          <p className="text-gray-500 text-lg mb-4">Product not found</p>
          <Link to="/products">
            <Button variant="secondary">
              <ArrowLeft className="h-4 w-4 mr-2" aria-hidden="true" />
              Back to Products
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const stars = getStarArray(product.rating.rate);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4">
          <Link to="/products" className="inline-flex items-center gap-2 text-gray-600 hover:text-primary-600 transition-colors">
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            Back to Products
          </Link>
        </div>
      </div>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          <section aria-label="Product image">
            <div className="aspect-square bg-gray-50 rounded-xl overflow-hidden">
              <img
                src={product.image}
                alt={product.title}
                className="w-full h-full object-contain p-8"
              />
            </div>
          </section>

          <section aria-label="Product details">
            <div className="space-y-6">
              <div>
                <Badge variant="category" value={product.category} className="text-sm capitalize mb-3">
                  {product.category}
                </Badge>
                <h1 className="text-3xl lg:text-4xl font-bold text-gray-900">{product.title}</h1>
              </div>

              <div className="flex items-center gap-4">
                <p className="text-3xl font-bold text-primary-600">{formatPrice(product.price)}</p>
                <div className="flex items-center gap-1">
                  {stars.map((star, i) => (
                    <Star
                      key={i}
                      className={cn(
                        'h-5 w-5',
                        star === 'full' ? 'fill-yellow-400 text-yellow-400' :
                        star === 'half' ? 'fill-yellow-400 text-yellow-400' :
                        'text-gray-300'
                      )}
                      aria-hidden="true"
                    />
                  ))}
                  <span className="text-sm text-gray-600 ml-1">
                    {product.rating.rate.toFixed(1)} ({product.rating.count} reviews)
                  </span>
                </div>
              </div>

              <div className="prose prose-lg max-w-none text-gray-700">
                <p className="whitespace-pre-wrap">{product.description}</p>
              </div>

              <div className="border-t border-gray-200 pt-6 space-y-4">
                <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                  <Truck className="h-6 w-6 text-primary-600 flex-shrink-0" aria-hidden="true" />
                  <div>
                    <p className="font-medium text-gray-900">Free Shipping</p>
                    <p className="text-sm text-gray-600">On orders over $50</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                  <RotateCcw className="h-6 w-6 text-primary-600 flex-shrink-0" aria-hidden="true" />
                  <div>
                    <p className="font-medium text-gray-900">Easy Returns</p>
                    <p className="text-sm text-gray-600">30-day return policy</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                  <Shield className="h-6 w-6 text-primary-600 flex-shrink-0" aria-hidden="true" />
                  <div>
                    <p className="font-medium text-gray-900">Secure Enquiry</p>
                    <p className="text-sm text-gray-600">Encrypted form submission</p>
                  </div>
                </div>
              </div>

              <div className="flex gap-4 pt-4 border-t border-gray-200">
                <Button
                  size="lg"
                  className="flex-1"
                  onClick={() => setShowEnquiry(true)}
                >
                  <ShoppingBag className="h-5 w-5 mr-2" aria-hidden="true" />
                  Enquire About This Product
                </Button>
              </div>
            </div>
          </section>
        </div>
      </main>

      <EnquiryModal
        product={product}
        isOpen={showEnquiry}
        onClose={() => setShowEnquiry(false)}
      />
    </div>
  );
}