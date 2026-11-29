import { useEffect, useState } from 'react';
import { useSearchParams, useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { ProductCard } from '../components/product/ProductCard';
import { CategoryNav } from '../components/product/CategoryNav';
import { SearchBar } from '../components/product/SearchBar';
import { useProductStore } from '../stores/product.store';

export function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const params = useParams<{ category?: string }>();
  const navigate = useNavigate();
  const { products, categories, isLoading, error, fetchProducts, fetchByCategory, fetchCategories, clearError, totalProducts } = useProductStore();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const page = parseInt(searchParams.get('page') || '1', 10);
  const searchQuery = searchParams.get('q') || '';
  const routeCategory = params.category || '';

  // Determine if we're on a category route (has path param)
  const isCategoryRoute = !!routeCategory;

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  useEffect(() => {
    if (routeCategory) {
      // URL contains original category name (from CategoryNav), match by name for UI state
      // Also try slug for backward compatibility
      const categoryObj = categories.find(
        c => c.name.toLowerCase() === routeCategory.toLowerCase() || c.slug === routeCategory
      );
      setSelectedCategory(categoryObj ? categoryObj.slug : routeCategory);
    } else {
      setSelectedCategory(null);
    }
  }, [routeCategory, categories]);

  // Fetch products - use category-specific endpoint when on category route
  useEffect(() => {
    const fetchParams = { page, limit: 20 };
    if (isCategoryRoute && routeCategory) {
      // Convert slug or name to original category name for API
      const categoryObj = categories.find(
        c => c.slug === routeCategory || c.name.toLowerCase() === routeCategory.toLowerCase()
      );
      const categoryName = categoryObj ? categoryObj.name : routeCategory;
      fetchByCategory(categoryName, fetchParams);
    } else {
      const queryParams: Record<string, string> = { page: page.toString() };
      if (searchQuery) queryParams.q = searchQuery;
      if (selectedCategory) queryParams.category = selectedCategory;
      fetchProducts(queryParams);
    }
  }, [page, searchQuery, selectedCategory, isCategoryRoute, routeCategory, categories, fetchProducts, fetchByCategory]);

  const handleSearch = (query: string) => {
    const newParams = new URLSearchParams(searchParams);
    if (query) {
      newParams.set('q', query);
    } else {
      newParams.delete('q');
    }
    newParams.set('page', '1');
    setSearchParams(newParams);
  };

  const handleCategoryClick = (category: string | null) => {
    setSelectedCategory(category);
    // Navigate to route path for category, or base /products for "All"
    if (category) {
      const categoryObj = categories.find(c => c.slug === category);
      const categoryName = categoryObj ? categoryObj.name : category;
      navigate(`/products/category/${encodeURIComponent(categoryName)}`, { replace: true });
    } else {
      navigate('/products', { replace: true });
    }
  };

  const handlePageChange = (newPage: number) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set('page', newPage.toString());
    setSearchParams(newParams);
  };

  const hasActiveFilters = searchQuery || selectedCategory;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200 sticky top-16 z-40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4">
          <SearchBar onSearch={handleSearch} initialValue={searchQuery} placeholder="Search products by name, description..." />
        </div>
        <div className="border-t border-gray-200 px-4 py-3 overflow-x-auto">
          <CategoryNav categories={categories} />
        </div>
      </div>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          <aside className="lg:w-64 flex-shrink-0 hidden lg:block">
            <div className="sticky top-24 space-y-4">
              <div className="bg-white rounded-xl border border-gray-200 p-4">
                <h3 className="font-semibold text-gray-900 mb-3">Filters</h3>
                <div className="space-y-2">
                  {categories.map((category) => (
                    <label key={category.slug} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="category"
                        value={category.slug}
                        checked={selectedCategory === category.slug}
                        onChange={() => handleCategoryClick(category.slug)}
                        className="w-4 h-4 text-primary-600 border-gray-300 focus:ring-primary-500"
                      />
                      <span className="text-sm text-gray-700 capitalize">{category.name}</span>
                    </label>
                  ))}
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="category"
                      value=""
                      checked={!selectedCategory}
                      onChange={() => handleCategoryClick(null)}
                      className="w-4 h-4 text-primary-600 border-gray-300 focus:ring-primary-500"
                    />
                    <span className="text-sm text-gray-700">All Categories</span>
                  </label>
                </div>
              </div>

              {hasActiveFilters && (
                <Button variant="secondary" onClick={() => handleCategoryClick(null)} className="w-full">
                  <X className="h-4 w-4 mr-2" aria-hidden="true" />
                  Clear Filters
                </Button>
              )}
            </div>
          </aside>

          <div className="flex-1">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">
                  {selectedCategory
                    ? categories.find(c => c.slug === selectedCategory)?.name || 'Products'
                    : 'All Products'}
                </h1>
                <p className="text-gray-600 mt-1">
                  {totalProducts || products.length} product{totalProducts !== 1 ? 's' : ''} found
                  {searchQuery && <span className="ml-2 text-primary-600">for &ldquo;{searchQuery}&rdquo;</span>}
                </p>
              </div>
            </div>

            {error && (
              <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200 text-red-700" role="alert">
                {error}
                <Button variant="ghost" size="sm" className="ml-2" onClick={clearError}>
                  Dismiss
                </Button>
              </div>
            )}

            {isLoading ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" aria-busy="true">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                  <ProductCard key={i} product={{ id: i, title: '', price: 0, description: '', category: '', image: '', rating: { rate: 0, count: 0 } }} />
                ))}
              </div>
            ) : products.length > 0 ? (
              <>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" role="list">
                  {products.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onEnquire={() => {}}
                    />
                  ))}
                </div>

                {totalProducts > products.length && (
                  <div className="mt-8 flex items-center justify-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handlePageChange(page - 1)}
                      disabled={page === 1}
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                      Previous
                    </Button>
                    <span className="text-sm text-gray-600 px-4">
                      Page {page} of {Math.ceil((totalProducts || products.length) / 20)}
                    </span>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handlePageChange(page + 1)}
                      disabled={page >= Math.ceil((totalProducts || products.length) / 20)}
                    >
                      Next
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-16">
                <p className="text-gray-500 text-lg">No products found</p>
                {hasActiveFilters && (
                  <Button variant="secondary" onClick={() => handleCategoryClick(null)} className="mt-4">
                    Clear filters to see all products
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}