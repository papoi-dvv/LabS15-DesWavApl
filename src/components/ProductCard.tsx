import Link from 'next/link';
import type { Product } from '@/types/product';

const fallbackImage = 'https://images.unsplash.com/photo-1591488320449-011701bb6704?auto=format&fit=crop&w=900&q=80';

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  return (
    <Link
      href={`/products/${product.id}`}
      className="product-card glass-card reveal"
      style={{ animationDelay: `${index * 45}ms` }}
    >
      <div className="product-image-wrap">
        <img src={product.imageUrl || fallbackImage} alt={product.nombre} className="product-image" />
      </div>
      <div className="product-card-body">
        <span className="category-pill">{product.category?.name || 'Sin categoría'}</span>
        <h2>{product.nombre}</h2>
        <p className="product-description">
          {product.descripcion || 'Producto de alto rendimiento para experiencias aceleradas.'}
        </p>
        <div className="product-card-footer">
          <strong>S/ {Number(product.precio).toFixed(2)}</strong>
          <span>Ver detalle</span>
        </div>
      </div>
    </Link>
  );
}
