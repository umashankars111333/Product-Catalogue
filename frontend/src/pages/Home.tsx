import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Star, ArrowRight, Tag, Truck, Shield } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card, CardContent } from '../components/ui/Card';
import { ProductCard } from '../components/product/ProductCard';
import { CategoryNav } from '../components/product/CategoryNav';
import { useProductStore } from '../stores/product.store';

export function Home() {
  const { featuredProducts, fetchFeatured, fetchCategories, categories, isLoadingFeatured, error } = useProductStore();

  useEffect(() => {
    fetchFeatured(5);
    fetchCategories();
  }, [fetchFeatured, fetchCategories]);

  const features = [
    { icon: Tag, title: 'Wide Selection', description: 'Curated products across multiple categories' },
    { icon: Star, title: 'Top Rated', description: 'Featured products with highest customer ratings' },
    { icon: Truck, title: 'Fast Delivery', description: 'Quick shipping on all orders' },
    { icon: Shield, title: 'Secure Enquiry', description: 'Safe and encrypted contact forms' },
  ];

  return (
    <div className="min-h-screen">
      <section className="relative overflow-hidden bg-gradient-to-b from-primary-50 to-white py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-100 text-primary-700 text-sm font-medium mb-6">
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" aria-hidden="true" />
              Top Rated Selection
            </div>
            <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 tracking-tight">
              Featured <span className="text-primary-600">Products</span>
            </h1>
            <p className="mt-4 text-lg text-gray-600 max-w-2xl mx-auto">
              Hand-picked top-rated products from our catalogue. Discover quality items
              that our customers love and trust.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 bg-white" aria-labelledby="featured-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-10">
            <div>
              <h2 id="featured-heading" className="text-2xl lg:text-3xl font-bold text-gray-900">
                Top 5 Featured Products
              </h2>
              <p className="mt-2 text-gray-600">Our highest-rated products as chosen by customers</p>
            </div>
            <Link to="/products">
              <Button variant="secondary">
                View All Products
                <ArrowRight className="h-4 w-4 ml-2" aria-hidden="true" />
              </Button>
            </Link>
          </div>

          {error && (
            <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200 text-red-700" role="alert">
              {error}
            </div>
          )}

          {isLoadingFeatured ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6" aria-busy="true">
              {[1, 2, 3, 4, 5].map((i) => (
                <Card key={i} className="animate-pulse">
                  <div className="aspect-square bg-gray-200" />
                  <CardContent className="p-4 space-y-3">
                    <div className="h-4 bg-gray-200 rounded w-3/4" />
                    <div className="h-4 bg-gray-200 rounded w-1/2" />
                    <div className="h-6 bg-gray-200 rounded w-1/4" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : featuredProducts.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6" role="list">
              {featuredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  variant="featured"
                  onEnquire={() => {}}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500">No featured products available</p>
            </div>
          )}
        </div>
      </section>

      <section className="py-16 bg-gray-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-2xl lg:text-3xl font-bold text-gray-900">Browse by Category</h2>
            <p className="mt-2 text-gray-600">Explore products organized by category</p>
          </div>
          <div className="justify-center">
            <CategoryNav categories={categories} />
          </div>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature) => (
              <Card key={feature.title} className="h-full text-center">
                <CardContent className="p-6">
                  <div className="w-14 h-14 rounded-xl bg-primary-100 text-primary-600 flex items-center justify-center mx-auto mb-4">
                    <feature.icon className="h-7 w-7" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{feature.title}</h3>
                  <p className="text-gray-600">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-primary-600">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl lg:text-3xl font-bold text-white mb-4">
            Ready to find your perfect product?
          </h2>
          <p className="text-primary-100 text-lg mb-8 max-w-2xl mx-auto">
            Browse our full catalogue or search for exactly what you need.
            Submit an enquiry and our sales team will get back to you.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/products">
              <Button size="lg" variant="secondary" className="bg-white text-primary-600 hover:bg-primary-50 w-full sm:w-auto">
                Browse Catalogue
              </Button>
            </Link>
            <Link to="/products">
              <Button size="lg" className="bg-primary-700 text-white hover:bg-primary-800 w-full sm:w-auto border border-primary-500">
                Search Products
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}