export interface FakeStoreProduct {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  rating: {
    rate: number;
    count: number;
  };
}

export interface Product {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  rating: {
    rate: number;
    count: number;
  };
}

export interface Category {
  name: string;
  slug: string;
}

export interface SearchParams {
  q?: string;
  category?: string;
  limit?: number;
  sort?: 'rating' | 'price' | 'title';
  page?: number;
}

export interface EnquiryInput {
  name: string;
  email: string;
  phone?: string;
  message: string;
  productId: number;
  productTitle: string;
}

export interface EnquiryResponse {
  success: boolean;
  message: string;
  enquiryId?: string;
}