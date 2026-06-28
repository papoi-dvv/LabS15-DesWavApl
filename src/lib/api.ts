import type { ApiResponse, AuthPayload, Category, Product, User } from '@/types/product';

export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

type RequestOptions = RequestInit & {
  token?: string | null;
};

export interface ProductFormPayload {
  nombre: string;
  precio: number;
  descripcion?: string;
  imageUrl?: string;
  categoryId: number;
}

const getStoredToken = () => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('auth_token');
};

async function request<T>(path: string, options: RequestOptions = {}): Promise<ApiResponse<T>> {
  const token = options.token ?? getStoredToken();
  const headers = new Headers(options.headers);

  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  const payload = await response.json().catch(() => ({
    success: false,
    message: 'No se pudo interpretar la respuesta del servidor',
  }));

  if (!response.ok) {
    throw new Error(payload.message || 'Ocurrió un error inesperado');
  }

  return payload;
}

export const api = {
  login: (email: string, password: string) =>
    request<AuthPayload>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  register: (name: string, email: string, password: string) =>
    request<AuthPayload>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    }),
  me: () => request<User>('/auth/me'),
  products: (categoryId?: string) => {
    const query = categoryId && categoryId !== 'all' ? `?categoryId=${categoryId}` : '';
    return request<Product[]>(`/products${query}`, { cache: 'no-store' });
  },
  product: (id: string) => request<Product>(`/products/${id}`, { cache: 'no-store' }),
  createProduct: (product: ProductFormPayload) =>
    request<Product>('/products', {
      method: 'POST',
      body: JSON.stringify(product),
    }),
  updateProduct: (id: number, product: ProductFormPayload) =>
    request<Product>(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(product),
    }),
  deleteProduct: (id: number) =>
    request<void>(`/products/${id}`, {
      method: 'DELETE',
    }),
  categories: () => request<Category[]>('/categories', { cache: 'no-store' }),
  createCategory: (category: Pick<Category, 'name' | 'description'>) =>
    request<Category>('/categories', {
      method: 'POST',
      body: JSON.stringify(category),
    }),
  updateCategory: (id: number, category: Pick<Category, 'name' | 'description'>) =>
    request<Category>(`/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(category),
    }),
  deleteCategory: (id: number) =>
    request<void>(`/categories/${id}`, {
      method: 'DELETE',
    }),
};
