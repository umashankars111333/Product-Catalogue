import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { ProductCard } from './ProductCard';

function renderWithRouter(ui: React.ReactElement) {
  return render(<MemoryRouter>{ui}</MemoryRouter>);
}

const mockProduct = {
  id: 1,
  title: 'Test Product',
  price: 29.99,
  description: 'A test product description',
  category: 'electronics',
  image: 'https://example.com/image.jpg',
  rating: { rate: 4.5, count: 120 }
};

describe('ProductCard', () => {
  const onEnquire = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders product title, price, and category', () => {
    renderWithRouter(<ProductCard product={mockProduct} onEnquire={onEnquire} />);

    expect(screen.getByText('Test Product')).toBeInTheDocument();
    expect(screen.getByText('$29.99')).toBeInTheDocument();
    expect(screen.getByText('electronics')).toBeInTheDocument();
  });

  it('renders rating with stars', () => {
    renderWithRouter(<ProductCard product={mockProduct} onEnquire={onEnquire} />);

    // Rating is in aria-label on the stars container
    const starsContainer = screen.getByLabelText('4.5 out of 5 stars');
    expect(starsContainer).toBeInTheDocument();
    expect(screen.getByText('(120)')).toBeInTheDocument();
  });

  it('renders product image', () => {
    renderWithRouter(<ProductCard product={mockProduct} onEnquire={onEnquire} />);

    const img = screen.getByAltText('Test Product');
    expect(img).toHaveAttribute('src', 'https://example.com/image.jpg');
  });

  it('calls onEnquire when Enquire button clicked', () => {
    renderWithRouter(<ProductCard product={mockProduct} onEnquire={onEnquire} />);

    const button = screen.getByRole('button', { name: /enquire/i });
    fireEvent.click(button);

    expect(onEnquire).toHaveBeenCalledWith(mockProduct);
  });

  it('shows featured variant badge when variant is featured', () => {
    renderWithRouter(<ProductCard product={mockProduct} variant="featured" onEnquire={onEnquire} />);

    // Badge shows "Top Rated" with star icon
    expect(screen.getByText('Top Rated')).toBeInTheDocument();
  });

  it('truncates long descriptions', () => {
    const longDescProduct = {
      ...mockProduct,
      description: 'A'.repeat(200)
    };
    renderWithRouter(<ProductCard product={longDescProduct} onEnquire={onEnquire} />);

    // truncate(str, 120) slices to 120 chars, trims, adds "..."
    const desc = screen.getByText(/^A{120}\.\.\.$/);
    expect(desc).toBeInTheDocument();
  });
});