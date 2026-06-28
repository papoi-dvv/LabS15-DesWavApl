'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import { EmptyState } from '@/components/EmptyState';
import { ProductGridSkeleton } from '@/components/Skeletons';
import { useToast } from '@/components/ToastProvider';
import { api, type ProductFormPayload } from '@/lib/api';
import type { Category, Product } from '@/types/product';

const initialForm = {
  nombre: '',
  precio: '',
  descripcion: '',
  imageUrl: '',
  categoryId: '',
};

export default function AdminPage() {
  const { showToast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [formData, setFormData] = useState(initialForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const isValid = useMemo(() => {
    const price = Number(formData.precio);
    return formData.nombre.trim().length >= 2 && price > 0 && Boolean(formData.categoryId);
  }, [formData]);

  const loadData = async () => {
    setError('');
    try {
      const [productsResponse, categoriesResponse] = await Promise.all([
        api.products(),
        api.categories(),
      ]);
      setProducts(productsResponse.data);
      setCategories(categoriesResponse.data);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'No se pudo cargar la administración');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const resetForm = () => {
    setFormData(initialForm);
    setEditingId(null);
  };

  const toPayload = (): ProductFormPayload => ({
    nombre: formData.nombre.trim(),
    precio: Number(formData.precio),
    descripcion: formData.descripcion.trim() || undefined,
    imageUrl: formData.imageUrl.trim() || undefined,
    categoryId: Number(formData.categoryId),
  });

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isValid) return;

    setSaving(true);
    try {
      if (editingId) {
        await api.updateProduct(editingId, toPayload());
        showToast('Producto actualizado', 'success');
      } else {
        await api.createProduct(toPayload());
        showToast('Producto creado', 'success');
      }
      resetForm();
      await loadData();
    } catch (saveError) {
      showToast(saveError instanceof Error ? saveError.message : 'No se pudo guardar el producto', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (product: Product) => {
    setEditingId(product.id);
    setFormData({
      nombre: product.nombre,
      precio: String(product.precio),
      descripcion: product.descripcion || '',
      imageUrl: product.imageUrl || '',
      categoryId: String(product.categoryId || product.category?.id || ''),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (product: Product) => {
    const confirmed = window.confirm(`¿Eliminar "${product.nombre}"? Esta acción no se puede deshacer.`);
    if (!confirmed) return;

    try {
      await api.deleteProduct(product.id);
      showToast('Producto eliminado', 'success');
      await loadData();
    } catch (deleteError) {
      showToast(deleteError instanceof Error ? deleteError.message : 'No se pudo eliminar el producto', 'error');
    }
  };

  return (
    <section className="shell admin-layout page-section">
      <aside className="admin-sidebar glass-card reveal">
        <span className="eyebrow">ADMIN</span>
        <h1>Panel de control</h1>
        <p>Gestiona catálogo, categorías e imágenes desde una vista optimizada.</p>
        <div className="admin-stats">
          <div>
            <strong>{products.length}</strong>
            <span>Productos</span>
          </div>
          <div>
            <strong>{categories.length}</strong>
            <span>Categorías</span>
          </div>
        </div>
      </aside>

      <div className="admin-content">
        <form className="admin-form glass-card reveal" onSubmit={handleSubmit}>
          <div className="section-title">
            <div>
              <span className="eyebrow">{editingId ? 'Edición' : 'Nuevo producto'}</span>
              <h2>{editingId ? 'Actualizar producto' : 'Crear producto'}</h2>
            </div>
            {editingId && (
              <button type="button" className="ghost-button" onClick={resetForm}>
                Cancelar
              </button>
            )}
          </div>

          <div className="form-grid two-columns">
            <label>
              Nombre
              <input
                value={formData.nombre}
                onChange={(event) => setFormData({ ...formData, nombre: event.target.value })}
                placeholder="GeForce RTX"
                required
              />
              {formData.nombre && formData.nombre.trim().length < 2 && <small>Usa al menos 2 caracteres.</small>}
            </label>

            <label>
              Precio
              <input
                type="number"
                min="0"
                step="0.01"
                value={formData.precio}
                onChange={(event) => setFormData({ ...formData, precio: event.target.value })}
                placeholder="1499.00"
                required
              />
              {formData.precio && Number(formData.precio) <= 0 && <small>El precio debe ser mayor a cero.</small>}
            </label>

            <label>
              Categoría
              <select
                value={formData.categoryId}
                onChange={(event) => setFormData({ ...formData, categoryId: event.target.value })}
                required
              >
                <option value="">Selecciona una categoría</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>{category.name}</option>
                ))}
              </select>
            </label>

            <label>
              URL de imagen
              <input
                type="url"
                value={formData.imageUrl}
                onChange={(event) => setFormData({ ...formData, imageUrl: event.target.value })}
                placeholder="https://..."
              />
            </label>

            <label className="full-span">
              Descripción
              <textarea
                rows={4}
                value={formData.descripcion}
                onChange={(event) => setFormData({ ...formData, descripcion: event.target.value })}
                placeholder="Describe el producto y sus beneficios principales."
              />
            </label>
          </div>

          <button className="primary-button" type="submit" disabled={!isValid || saving}>
            {saving ? 'Guardando...' : editingId ? 'Actualizar producto' : 'Crear producto'}
          </button>
        </form>

        <div className="admin-table glass-card reveal">
          <div className="section-title">
            <div>
              <span className="eyebrow">Catálogo</span>
              <h2>Productos publicados</h2>
            </div>
          </div>

          {loading && <ProductGridSkeleton />}

          {!loading && error && <EmptyState title="No se pudo cargar" message={error} />}

          {!loading && !error && products.length === 0 && (
            <EmptyState
              title="Catálogo vacío"
              message="Crea tu primer producto con imagen y categoría para publicarlo."
            />
          )}

          {!loading && !error && products.length > 0 && (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Producto</th>
                    <th>Categoría</th>
                    <th>Precio</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr key={product.id}>
                      <td>
                        <div className="table-product">
                          <img src={product.imageUrl || 'https://images.unsplash.com/photo-1591488320449-011701bb6704?auto=format&fit=crop&w=200&q=80'} alt="" />
                          <div>
                            <strong>{product.nombre}</strong>
                            <span>{product.descripcion || 'Sin descripción'}</span>
                          </div>
                        </div>
                      </td>
                      <td>{product.category?.name || 'Sin categoría'}</td>
                      <td>S/ {Number(product.precio).toFixed(2)}</td>
                      <td>
                        <div className="row-actions">
                          <button type="button" className="ghost-button" onClick={() => handleEdit(product)}>
                            Editar
                          </button>
                          <button type="button" className="danger-button" onClick={() => handleDelete(product)}>
                            Eliminar
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
