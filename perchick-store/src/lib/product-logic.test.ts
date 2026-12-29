import { describe, expect, it } from "vitest";
import {
  calculateOrderTotal,
  ProductFormInput,
  validateProductForm,
} from "./product-logic";

describe("calculateOrderTotal", () => {
  it("menghitung total harga dengan benar untuk pesanan normal (happy path)", () => {
    // Arrange
    const price = 42000;
    const quantity = 3;
    const stock = 10;

    // Act
    const total = calculateOrderTotal(price, quantity, stock);

    // Assert
    expect(total).toBe(126000);
  });

  it("mengizinkan jumlah pesanan tepat sama dengan batas maksimum stok (edge case)", () => {
    // Arrange
    const price = 35000;
    const quantity = 5;
    const stock = 5;

    // Act
    const total = calculateOrderTotal(price, quantity, stock);

    // Assert
    expect(total).toBe(175000);
  });

  it("melempar error jika jumlah pesanan nol, melebihi stok, atau desimal", () => {
    // Arrange
    const price = 42000;
    const stock = 5;

    // Act & Assert
    expect(() => calculateOrderTotal(price, 0, stock)).toThrow(
      "Jumlah pesanan minimal 1"
    );
    expect(() => calculateOrderTotal(price, 6, stock)).toThrow(
      "melebihi stok tersedia"
    );
    expect(() => calculateOrderTotal(price, 1.5, stock)).toThrow(
      "bilangan bulat"
    );
  });
});

describe("validateProductForm", () => {
  const validPayload: ProductFormInput = {
    name: "Perchick Crispy Nugget",
    category: "nugget-karaage",
    price: 42000,
    weight: "500 gr",
    stock: 25,
    image: "https://images.unsplash.com/photo-1562967914-608f82629710",
    description: "Nugget ayam renyah dari daging dada segar pilihan.",
  };

  it("mengembalikan valid=true ketika seluruh input form memenuhi syarat (happy path)", () => {
    // Arrange
    const input: ProductFormInput = { ...validPayload };

    // Act
    const result = validateProductForm(input);

    // Assert
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual({});
  });

  it("menerima stok bernilai 0 sebagai kondisi produk habis (edge case)", () => {
    // Arrange
    const input: ProductFormInput = { ...validPayload, stock: 0 };

    // Act
    const result = validateProductForm(input);

    // Assert
    expect(result.valid).toBe(true);
    expect(result.errors.stock).toBeUndefined();
  });

  it("mengembalikan valid=false beserta pesan error jika input tidak valid", () => {
    // Arrange
    const invalidInput: ProductFormInput = {
      name: "AB",
      category: "",
      price: 0,
      weight: "",
      stock: -3,
      image: "bukan-url-gambar",
      description: "Pendek",
    };

    // Act
    const result = validateProductForm(invalidInput);

    // Assert
    expect(result.valid).toBe(false);
    expect(result.errors.name).toBeDefined();
    expect(result.errors.category).toBeDefined();
    expect(result.errors.price).toBeDefined();
    expect(result.errors.weight).toBeDefined();
    expect(result.errors.stock).toBeDefined();
    expect(result.errors.image).toBeDefined();
    expect(result.errors.description).toBeDefined();
  });
});
