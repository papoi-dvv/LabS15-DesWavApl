'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { EmptyState } from '@/components/EmptyState';
import { ProductGridSkeleton } from '@/components/Skeletons';
import { api } from '@/lib/api';
import type { Product } from '@/types/product';

const fallbackImage = 'https://images.unsplash.com/photo-1591488320449-011701bb6704?auto=format&fit=crop&w=1200&q=80';

export default function ProductDetailPage() {
  const params = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadProduct = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await api.product(params.id);
        setProduct(response.data);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : 'Producto no encontrado');
      } finally {
        setLoading(false);
      }
    };

    loadProduct();
  }, [params.id]);

  if (loading) {
    return (
      <section className="shell page-section">
        <ProductGridSkeleton />
      </section>
    );
  }

  if (error || !product) {
    return (
      <section className="shell page-section">
        <EmptyState title="Producto no disponible" message={error || 'No encontramos este producto.'} />
      </section>
    );
  }

  return (
    <section className="shell page-section">
      <Link href="/" className="back-link">Volver al catálogo</Link>

      <article className="detail-layout reveal">
        <div className="detail-media glass-card">
          <img src={product.imageUrl || fallbackImage} alt={product.nombre} />
        </div>

        <div className="detail-info glass-card">
          <span className="category-pill">{product.category?.name || 'Sin categoría'}</span>
          <h1>{product.nombre}</h1>
          <strong className="detail-price">S/ {Number(product.precio).toFixed(2)}</strong>
          <p>{product.descripcion || 'Producto diseñado para experiencias de alto rendimiento.'}</p>
          <div className="detail-meta">
            <span>ID producto</span>
            <strong>{product.id}</strong>
          </div>
        </div>
      </article>
    </section>
  );
}
