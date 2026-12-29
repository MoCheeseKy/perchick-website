export interface ProductFormInput {
  name: string;
  category: string;
  price: number;
  weight: string;
  stock: number;
  image: string;
  description: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function calculateOrderTotal(
  price: number,
  quantity: number,
  stock?: number
): number {
  if (typeof price !== "number" || !Number.isFinite(price) || price < 0) {
    throw new Error("Harga produk tidak valid");
  }

  if (
    typeof quantity !== "number" ||
    !Number.isInteger(quantity) ||
    quantity < 1
  ) {
    throw new Error("Jumlah pesanan minimal 1 dan harus bilangan bulat");
  }

  if (stock !== undefined) {
    if (typeof stock !== "number" || !Number.isInteger(stock) || stock < 0) {
      throw new Error("Stok produk tidak valid");
    }
    if (quantity > stock) {
      throw new Error("Jumlah pesanan melebihi stok tersedia");
    }
  }

  return price * quantity;
}

export function validateProductForm(data: ProductFormInput): ValidationResult {
  const errors: Record<string, string> = {};

  if (!data.name || data.name.trim().length < 3) {
    errors.name = "Nama produk minimal 3 karakter";
  }

  if (!data.category || !data.category.trim()) {
    errors.category = "Kategori produk wajib dipilih";
  }

  if (!data.weight || !data.weight.trim()) {
    errors.weight = "Berat kemasan wajib diisi";
  }

  if (
    typeof data.price !== "number" ||
    !Number.isFinite(data.price) ||
    data.price <= 0
  ) {
    errors.price = "Harga produk harus lebih dari 0";
  }

  if (
    typeof data.stock !== "number" ||
    !Number.isInteger(data.stock) ||
    data.stock < 0
  ) {
    errors.stock = "Stok harus berupa bilangan bulat minimal 0";
  }

  if (!data.image || !/^https?:\/\/.+/.test(data.image.trim())) {
    errors.image = "URL gambar harus diawali http:// atau https://";
  }

  if (!data.description || data.description.trim().length < 10) {
    errors.description = "Deskripsi produk minimal 10 karakter";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
