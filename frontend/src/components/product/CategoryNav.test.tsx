import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { CategoryNav } from './CategoryNav';

const mockCategories = [
  { name: 'Electronics', slug: 'electronics' },
  { name: 'Jewelery', slug: 'jewelery' },
  { name: "Men's Clothing", slug: "men's-clothing" },
  { name: "Women's Clothing", slug: "women's-clothing" }
];

function renderWithRouter(ui: React.ReactElement, initialPath = '/products') {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>{ui}</MemoryRouter>
  );
}

describe('CategoryNav', () => {
  it('renders All Products link', () => {
    renderWithRouter(<CategoryNav categories={mockCategories} />);

    expect(screen.getByRole('link', { name: 'All Products' })).toBeInTheDocument();
  });

  it('renders all category links', () => {
    renderWithRouter(<CategoryNav categories={mockCategories} />);

    mockCategories.forEach(cat => {
      expect(screen.getByRole('link', { name: cat.name })).toBeInTheDocument();
    });
  });

  it('highlights active category based on pathname', () => {
    renderWithRouter(
      <CategoryNav categories={mockCategories} />,
      '/products/category/Electronics'
    );

    const electronicsLink = screen.getByRole('link', { name: 'Electronics' });
    expect(electronicsLink).toHaveClass('bg-primary-600');
    expect(electronicsLink).toHaveClass('text-white');
  });

  it('highlights All Products when on base products path', () => {
    renderWithRouter(
      <CategoryNav categories={mockCategories} />,
      '/products'
    );

    const allLink = screen.getByRole('link', { name: 'All Products' });
    expect(allLink).toHaveClass('bg-primary-600');
    expect(allLink).toHaveClass('text-white');
  });

  it('generates correct href with encoded category names', () => {
    renderWithRouter(<CategoryNav categories={mockCategories} />);

    const mensLink = screen.getByRole('link', { name: "Men's Clothing" });
    const href = mensLink.getAttribute('href');
    expect(href).toContain('/products/category/');
    expect(href).toContain('Men');
    expect(href).toContain('Clothing');
  });
});