'use client';

import { useEffect, useMemo, useState } from 'react';
import { EmptyState } from '@/components/EmptyState';
import { ProductCard } from '@/components/ProductCard';
import { ProductGridSkeleton } from '@/components/Skeletons';
import { api } from '@/lib/api';
import type { Category, Product } from '@/types/product';

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadCatalog = async () => {
      setLoading(true);
      setError('');

      try {
        const [productsResponse, categoriesResponse] = await Promise.all([
          api.products(selectedCategory),
          api.categories(),
        ]);
        setProducts(productsResponse.data);
        setCategories(categoriesResponse.data);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : 'No se pudo cargar el catálogo');
      } finally {
        setLoading(false);
      }
    };

    loadCatalog();
  }, [selectedCategory]);

  const productCount = useMemo(() => products.length, [products]);

  return (
    <section className="shell page-section">
      <div className="hero-panel glass-card reveal">
        <div>
          <span className="eyebrow">Marketplace acelerado</span>
          <h1>Productos preparados para rendimiento visual, IA y creación.</h1>
          <p>
            Explora el catálogo, filtra por categorías y encuentra componentes de alto desempeño
            en una experiencia clara, segura y moderna.
          </p>
        </div>
        <div className="hero-metric" aria-label={`${productCount} productos disponibles`}>
          <strong>{productCount}</strong>
          <span>productos</span>
        </div>
      </div>

      <div className="toolbar glass-card reveal">
        <div>
          <span className="toolbar-label">Categoría</span>
          <strong>{selectedCategory === 'all' ? 'Todas' : categories.find((item) => String(item.id) === selectedCategory)?.name}</strong>
        </div>
        <div className="segmented-control" role="tablist" aria-label="Filtro de categorías">
          <button
            type="button"
            className={selectedCategory === 'all' ? 'active' : ''}
            onClick={() => setSelectedCategory('all')}
          >
            Todas
          </button>
          {categories.map((category) => (
            <button
              type="button"
              key={category.id}
              className={selectedCategory === String(category.id) ? 'active' : ''}
              onClick={() => setSelectedCategory(String(category.id))}
            >
              {category.name}
            </button>
          ))}
        </div>
      </div>

      {loading && <ProductGridSkeleton />}

      {!loading && error && (
        <EmptyState title="No pudimos cargar el catálogo" message={error} />
      )}

      {!loading && !error && products.length === 0 && (
        <EmptyState
          title="No hay productos para esta categoría"
          message="Cuando el administrador agregue productos, aparecerán aquí automáticamente."
        />
      )}

      {!loading && !error && products.length > 0 && (
        <div className="product-grid">
          {products.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
        </div>
      )}
    </section>
  );
}
