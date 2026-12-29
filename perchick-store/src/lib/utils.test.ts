import { describe, expect, it } from "vitest";
import { formatRupiah } from "./utils";

describe("formatRupiah", () => {
  it("memformat angka nominal normal menjadi format mata uang IDR", () => {
    // Arrange
    const nominal = 42000;

    // Act
    const result = formatRupiah(nominal).replace(/\s+/g, " ");

    // Assert
    expect(result).toBe("Rp 42.000");
  });

  it("tetap valid untuk kasus tepi nominal nol (0)", () => {
    // Arrange
    const nominal = 0;

    // Act
    const result = formatRupiah(nominal).replace(/\s+/g, " ");

    // Assert
    expect(result).toBe("Rp 0");
  });

  it("melempar error jika nominal bernilai negatif atau bukan angka valid", () => {
    // Arrange
    const negativeAmount = -5000;
    const invalidAmount = Number.NaN;

    // Act & Assert
    expect(() => formatRupiah(negativeAmount)).toThrow();
    expect(() => formatRupiah(invalidAmount)).toThrow();
  });
});
