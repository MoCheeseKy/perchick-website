import { ProductInterface, CategoryInterface } from "@/components/_shared/ProductCard/_types";

function getApiBaseUrl(): string {
  const configuredUrl = process.env.NEXT_PUBLIC_API_URL?.trim().replace(
    /\/$/,
    ""
  );
  if (configuredUrl) {
    return configuredUrl;
  }
  if (process.env.NODE_ENV !== "production") {
    return "http://localhost:8000";
  }
  throw new Error("NEXT_PUBLIC_API_URL belum dikonfigurasi");
}

export interface FetchProductsParams {
  category?: string;
  search?: string;
  sort?: string;
  featured?: boolean;
}

export async function fetchProducts(
  params?: FetchProductsParams
): Promise<ProductInterface[]> {
  const searchParams = new URLSearchParams();

  if (params?.category && params.category !== "all") {
    searchParams.set("category", params.category);
  }
  if (params?.search?.trim()) {
    searchParams.set("search", params.search.trim());
  }
  if (params?.sort && params.sort !== "default") {
    searchParams.set("sort", params.sort);
  }
  if (params?.featured !== undefined) {
    searchParams.set("featured", String(params.featured));
  }

  const queryString = searchParams.toString();
  const baseUrl = getApiBaseUrl();
  const url = queryString
    ? `${baseUrl}/products?${queryString}`
    : `${baseUrl}/products`;

  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`Failed to fetch products (${res.status})`);
  }
  return res.json();
}

export async function fetchProductById(
  id: string
): Promise<ProductInterface | null> {
  const res = await fetch(`${getApiBaseUrl()}/products/${id}`, {
    cache: "no-store",
  });
  if (res.status === 404) {
    return null;
  }
  if (!res.ok) {
    throw new Error(`Failed to fetch product (${res.status})`);
  }
  return res.json();
}

export async function fetchCategories(): Promise<CategoryInterface[]> {
  const res = await fetch(`${getApiBaseUrl()}/categories`, {
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch categories (${res.status})`);
  }
  return res.json();
}

export async function createProduct(
  newProduct: Omit<ProductInterface, "id">
): Promise<ProductInterface> {
  const res = await fetch(`${getApiBaseUrl()}/products`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(newProduct),
  });
  if (!res.ok) {
    throw new Error(`Failed to create product (${res.status})`);
  }
  return res.json();
}

export async function updateProduct(
  id: string,
  updatedData: Partial<ProductInterface>
): Promise<ProductInterface> {
  const res = await fetch(`${getApiBaseUrl()}/products/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updatedData),
  });
  if (!res.ok) {
    throw new Error(`Failed to update product (${res.status})`);
  }
  return res.json();
}

export interface AdminLoginResponse {
  accessToken: string;
  username: string;
  role: string;
}

export interface AiProductDraftResponse {
  draft: {
    name: string;
    category: string;
    categoryName: string;
    price: number;
    weight: string;
    stock: number;
    image: string;
    description: string;
    isFeatured: boolean;
  };
  usedFallback: boolean;
  fallbackFields: string[];
}

export async function loginAdmin(
  username: string,
  password: string
): Promise<AdminLoginResponse> {
  const res = await fetch(`${getApiBaseUrl()}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => null);
    throw new Error(
      errorBody?.message || `Gagal login admin (${res.status})`
    );
  }
  return res.json();
}

export async function generateAiProductDraft(
  prompt: string,
  token: string
): Promise<AiProductDraftResponse> {
  const res = await fetch(`${getApiBaseUrl()}/ai/product-draft`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ prompt }),
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => null);
    throw new Error(
      errorBody?.message || `Gagal membuat draf AI (${res.status})`
    );
  }
  return res.json();
}

export async function deleteProduct(id: string): Promise<boolean> {
  const res = await fetch(`${getApiBaseUrl()}/products/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) {
    throw new Error(`Failed to delete product (${res.status})`);
  }
  return true;
}
