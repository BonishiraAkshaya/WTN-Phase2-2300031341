import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Category, CategoryPayload, PagedResponse, Product, ProductPayload } from '../models/catalog.models';

export interface ProductSearchQuery {
  q?: string;
  categoryId?: number | null;
  minPrice?: number | null;
  maxPrice?: number | null;
  state?: string;
  organic?: boolean | null;
  sort?: string;
  page?: number;
  size?: number;
}

@Injectable({ providedIn: 'root' })
export class CatalogApiService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiBaseUrl;

  listCategories(): Observable<Category[]> {
    return this.http.get<Category[]>(`${this.base}/categories`);
  }

  listAllCategories(): Observable<Category[]> {
    return this.http.get<Category[]>(`${this.base}/categories/all`);
  }

  createCategory(payload: CategoryPayload): Observable<Category> {
    return this.http.post<Category>(`${this.base}/categories`, payload);
  }

  updateCategory(id: number, payload: CategoryPayload): Observable<Category> {
    return this.http.put<Category>(`${this.base}/categories/${id}`, payload);
  }

  deactivateCategory(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.base}/categories/${id}`);
  }

  searchProducts(query: ProductSearchQuery): Observable<PagedResponse<Product>> {
    let params = new HttpParams();
    if (query.q?.trim()) params = params.set('q', query.q.trim());
    if (query.categoryId) params = params.set('categoryId', query.categoryId);
    if (query.minPrice != null) params = params.set('minPrice', query.minPrice);
    if (query.maxPrice != null) params = params.set('maxPrice', query.maxPrice);
    if (query.state?.trim()) params = params.set('state', query.state.trim());
    if (query.organic != null) params = params.set('organic', query.organic);
    if (query.sort) params = params.set('sort', query.sort);
    params = params.set('page', query.page ?? 0);
    params = params.set('size', query.size ?? 12);
    return this.http.get<PagedResponse<Product>>(`${this.base}/products`, { params });
  }

  getProduct(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.base}/products/${id}`);
  }

  listMyProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(`${this.base}/products/mine`);
  }

  createProduct(payload: ProductPayload): Observable<Product> {
    return this.http.post<Product>(`${this.base}/products`, payload);
  }

  updateProduct(id: number, payload: ProductPayload): Observable<Product> {
    return this.http.put<Product>(`${this.base}/products/${id}`, payload);
  }

  deleteProduct(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.base}/products/${id}`);
  }

  listAllAdmin(page = 0, size = 20): Observable<PagedResponse<Product>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<PagedResponse<Product>>(`${this.base}/products/admin`, { params });
  }

  updateProductStatus(id: number, active: boolean): Observable<Product> {
    return this.http.patch<Product>(`${this.base}/products/admin/${id}/status`, { active });
  }

  uploadProductImage(file: File): Observable<{ imageUrl: string }> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<{ imageUrl: string }>(`${this.base}/products/images`, formData);
  }
}
