"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Package,
  Loader2,
  Download,
  Upload,
  X,
  AlertCircle,
  CheckCircle2,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import DataTable, { type Column } from "@/components/admin/DataTable";
import { formatCurrency, getStatusColor, getImageUrl } from "@/lib/utils";
import { api } from "@/lib/api";
import type { Product } from "@/types";

function mapBackendProduct(p: any): Product {
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    sku: p.sku || "",
    description: p.description || "",
    shortDescription: p.shortDescription || "",
    price: p.price,
    compareAtPrice: p.compareAtPrice,
    costPrice: p.costPrice,
    category: p.category || {
      id: p.categoryId,
      name: "Unknown",
      slug: "unknown",
      productCount: 0,
      isActive: true,
      sortOrder: 0,
      createdAt: "",
    },
    categoryId: p.categoryId,
    brand: p.brand,
    brandId: p.brandId,
    images: (p.images || []).map((img: any) => ({
      id: img.id,
      url: img.url,
      alt: img.alt || "",
      position: img.sortOrder || 0,
    })),
    variants: (p.variants || []).map((v: any) => ({
      id: v.id,
      name: v.name,
      sku: v.sku || "",
      price: v.price,
      stock: v.stockQuantity || 0,
      options: {},
      image: v.image,
    })),
    stock: p.inventory?.quantity ?? 0,
    lowStockThreshold: p.inventory?.lowStockThreshold ?? 5,
    status: (p.status || "ACTIVE").toLowerCase() as
      | "active"
      | "draft"
      | "archived",
    tags: Array.isArray(p.tags)
      ? p.tags
      : typeof p.tags === "string"
        ? p.tags.split(",").map((t: string) => t.trim())
        : [],
    seo: {
      title: p.metaTitle || "",
      description: p.metaDescription || "",
      keywords: p.keywords || [],
    },
    rating: p.averageRating || 0,
    reviewCount: p.reviewCount || 0,
    salesCount: p.totalSold || 0,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  };
}

const CSV_TEMPLATE_HEADERS = [
  "name",
  "sku",
  "description",
  "shortDescription",
  "price",
  "compareAtPrice",
  "costPrice",
  "stock",
  "categoryId",
  "brandId",
  "status",
  "isFeatured",
  "isNewArrival",
  "imageUrl",
  "tags",
  "metaTitle",
  "metaDescription",
];

const CSV_TEMPLATE_EXAMPLES = [
  [
    "Elegant Wave Lace Front Wig",
    "LT-EWL-001",
    "Premium synthetic lace front wig with natural wave pattern",
    "Natural wave lace front",
    "299.99",
    "399.99",
    "120.00",
    "25",
    "",
    "",
    "ACTIVE",
    "true",
    "false",
    "https://example.com/image.jpg",
    "lace front,wavy,synthetic",
    "Elegant Wave Lace Front | Luxe Tress",
    "Shop elegant wave lace front wig at Luxe Tress",
  ],
];

function parseCSV(text: string): Record<string, string>[] {
  const lines = text.trim().split("\n");
  if (lines.length < 2) return [];

  const headers = lines[0]
    .split(",")
    .map((h) => h.trim().replace(/^"|"$/g, "").toLowerCase());
  const rows: Record<string, string>[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values: string[] = [];
    let current = "";
    let inQuotes = false;

    for (let j = 0; j < lines[i].length; j++) {
      const char = lines[i][j];
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === "," && !inQuotes) {
        values.push(current.trim());
        current = "";
      } else {
        current += char;
      }
    }
    values.push(current.trim());

    if (values.length === headers.length) {
      const row: Record<string, string> = {};
      headers.forEach((h, idx) => {
        row[h] = values[idx]?.replace(/^"|"$/g, "") || "";
      });
      rows.push(row);
    }
  }

  return rows;
}

function generateTemplateCSV(): string {
  const header = CSV_TEMPLATE_HEADERS.join(",");
  const example = CSV_TEMPLATE_EXAMPLES[0].join(",");
  return `${header}\n${example}`;
}

interface ImportResult {
  created: number;
  skipped: number;
  errors: string[];
}

export default function ProductsPage() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showImport, setShowImport] = useState(false);
  const [csvData, setCsvData] = useState<Record<string, string>[]>([]);
  const [csvFileName, setCsvFileName] = useState("");
  const [isImporting, setIsImporting] = useState(false);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const [csvError, setCsvError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await api.getProducts({ page: 1, pageSize: 100 });
        if (response.success && response.data) {
          const paginated = response.data as any;
          const items = paginated.data || paginated;
          if (Array.isArray(items)) {
            setProducts(items.map(mapBackendProduct));
          }
        }
      } catch {
        setProducts([]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setCsvError("");
    setImportResult(null);

    if (!file.name.endsWith(".csv")) {
      setCsvError("Please select a .csv file");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const parsed = parseCSV(text);

      if (parsed.length === 0) {
        setCsvError("No valid rows found. Check CSV format.");
        return;
      }

      const missingName = parsed.some((r) => !r.name);
      const missingPrice = parsed.some((r) => !r.price);
      if (missingName || missingPrice) {
        setCsvError("All rows must have 'name' and 'price' columns.");
        return;
      }

      setCsvData(parsed);
      setCsvFileName(file.name);
    };
    reader.readAsText(file);
    e.target.value = "";
  }, []);

  const handleImport = async () => {
    if (csvData.length === 0) return;

    setIsImporting(true);
    try {
      const result = await api.importProducts(csvData);
      if (result.success && result.data) {
        setImportResult(result.data);
        if (result.data.created > 0) {
          const response = await api.getProducts({ page: 1, pageSize: 100 });
          if (response.success && response.data) {
            const paginated = response.data as any;
            const items = paginated.data || paginated;
            if (Array.isArray(items)) {
              setProducts(items.map(mapBackendProduct));
            }
          }
        }
      }
    } catch (err: any) {
      setCsvError(err.message || "Import failed");
    } finally {
      setIsImporting(false);
    }
  };

  const downloadTemplate = () => {
    const csv = generateTemplateCSV();
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "product-import-template.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const resetImport = () => {
    setCsvData([]);
    setCsvFileName("");
    setImportResult(null);
    setCsvError("");
  };

  const columns: Column<Product>[] = [
    {
      key: "image",
      title: "Image",
      render: (_, row) => (
        <div className="h-10 w-10 overflow-hidden rounded-lg bg-muted">
          {row.images[0]?.url ? (
            <img
              src={getImageUrl(row.images[0].url)}
              alt={row.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground">
              {row.name.charAt(0)}
            </div>
          )}
        </div>
      ),
      className: "w-16",
    },
    {
      key: "name",
      title: "Name",
      sortable: true,
      render: (_, row) => (
        <div>
          <p className="font-medium">{row.name}</p>
          <p className="text-xs text-muted-foreground">{row.sku}</p>
        </div>
      ),
    },
    {
      key: "price",
      title: "Price",
      sortable: true,
      render: (value) => (
        <div>
          <p className="font-medium">{formatCurrency(value as number)}</p>
          {(value as number) < 100 && (
            <p className="text-xs text-muted-foreground line-through">
              {formatCurrency((value as number) * 1.3)}
            </p>
          )}
        </div>
      ),
    },
    {
      key: "stock",
      title: "Stock",
      sortable: true,
      render: (value) => (
        <span
          className={
            (value as number) <= 5
              ? "font-medium text-destructive"
              : "text-muted-foreground"
          }
        >
          {value as number}
        </span>
      ),
    },
    {
      key: "status",
      title: "Status",
      render: (value) => (
        <Badge variant="secondary" className={getStatusColor(value as string)}>
          {(value as string).charAt(0).toUpperCase() +
            (value as string).slice(1)}
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Products</h1>
          <p className="text-muted-foreground">Manage your product catalog</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={downloadTemplate}>
            <FileText className="mr-2 h-4 w-4" />
            CSV Template
          </Button>
          <Button
            variant="outline"
            onClick={async () => {
              const csv = await api.exportProducts();
              const blob = new Blob([csv], { type: "text/csv" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = "products.csv";
              a.click();
              URL.revokeObjectURL(url);
            }}
          >
            <Download className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
          <Button variant="outline" onClick={() => setShowImport(true)}>
            <Upload className="mr-2 h-4 w-4" />
            Import CSV
          </Button>
          <Button onClick={() => router.push("/products/new")}>
            <Plus className="mr-2 h-4 w-4" />
            Add Product
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <DataTable
          data={products}
          columns={columns}
          searchable
          searchPlaceholder="Search products..."
          searchKeys={["name", "sku"]}
          selectable
          onView={(row) => router.push(`/products/${row.id}`)}
          onEdit={(row) => router.push(`/products/${row.id}`)}
          onDelete={(row) => {
            setProducts(products.filter((p) => p.id !== row.id));
          }}
          onBulkDelete={(rows) => {
            const ids = rows.map((r) => r.id);
            setProducts(products.filter((p) => !ids.includes(p.id)));
          }}
          pageSize={10}
        />
      )}

      {showImport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="mx-4 w-full max-w-3xl rounded-xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Import Products from CSV</h2>
              <button
                onClick={() => {
                  setShowImport(false);
                  resetImport();
                }}
                className="rounded-lg p-1 hover:bg-gray-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {!csvData.length && !importResult && (
              <div className="space-y-4">
                <p className="text-sm text-gray-600">
                  Upload a CSV file with product data. Required columns:{" "}
                  <strong>name</strong> and <strong>price</strong>.
                </p>

                <div className="rounded-lg border-2 border-dashed border-gray-300 p-8 text-center hover:border-amber-400 transition-colors">
                  <Upload className="mx-auto mb-3 h-10 w-10 text-gray-400" />
                  <p className="mb-2 text-sm font-medium text-gray-700">
                    Drop CSV file here or click to browse
                  </p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Choose File
                  </Button>
                </div>

                {csvError && (
                  <div className="flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    {csvError}
                  </div>
                )}

                <div className="rounded-lg bg-gray-50 p-4">
                  <p className="mb-2 text-xs font-medium text-gray-500 uppercase tracking-wide">
                    CSV Format Reference
                  </p>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="border-b border-gray-200">
                          {CSV_TEMPLATE_HEADERS.map((h) => (
                            <th
                              key={h}
                              className="px-2 py-1 text-left font-medium text-gray-600"
                            >
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {CSV_TEMPLATE_EXAMPLES.map((row, i) => (
                          <tr key={i}>
                            {row.map((val, j) => (
                              <td
                                key={j}
                                className="px-2 py-1 text-gray-500 max-w-[100px] truncate"
                              >
                                {val || "-"}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {csvData.length > 0 && !importResult && (
              <div className="space-y-4">
                <div className="flex items-center justify-between rounded-lg bg-blue-50 p-3">
                  <div className="flex items-center gap-2 text-sm text-blue-700">
                    <FileText className="h-4 w-4" />
                    <span>
                      <strong>{csvFileName}</strong> — {csvData.length} products
                      ready to import
                    </span>
                  </div>
                  <Button variant="ghost" size="sm" onClick={resetImport}>
                    Change file
                  </Button>
                </div>

                <div className="max-h-64 overflow-auto rounded-lg border">
                  <table className="w-full text-sm">
                    <thead className="sticky top-0 bg-gray-50">
                      <tr className="border-b">
                        <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">
                          #
                        </th>
                        <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">
                          Name
                        </th>
                        <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">
                          SKU
                        </th>
                        <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">
                          Price
                        </th>
                        <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">
                          Stock
                        </th>
                        <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {csvData.slice(0, 20).map((row, i) => (
                        <tr key={i} className="border-b last:border-0">
                          <td className="px-3 py-2 text-gray-500">{i + 1}</td>
                          <td className="px-3 py-2 font-medium">{row.name}</td>
                          <td className="px-3 py-2 text-gray-500">
                            {row.sku || "-"}
                          </td>
                          <td className="px-3 py-2">${row.price}</td>
                          <td className="px-3 py-2">{row.stock || "0"}</td>
                          <td className="px-3 py-2">
                            <Badge variant="secondary">
                              {row.status || "ACTIVE"}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {csvData.length > 20 && (
                    <p className="p-2 text-center text-xs text-gray-500">
                      ...and {csvData.length - 20} more rows
                    </p>
                  )}
                </div>

                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={resetImport}>
                    Cancel
                  </Button>
                  <Button onClick={handleImport} disabled={isImporting}>
                    {isImporting ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Upload className="mr-2 h-4 w-4" />
                    )}
                    Import {csvData.length} Products
                  </Button>
                </div>
              </div>
            )}

            {importResult && (
              <div className="space-y-4">
                <div className="rounded-lg bg-green-50 p-4">
                  <div className="flex items-center gap-2 text-sm font-medium text-green-800">
                    <CheckCircle2 className="h-5 w-5" />
                    Import Complete
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-green-600 font-medium">
                        {importResult.created}
                      </span>{" "}
                      products created
                    </div>
                    <div>
                      <span className="text-yellow-600 font-medium">
                        {importResult.skipped}
                      </span>{" "}
                      skipped (duplicates or errors)
                    </div>
                  </div>
                </div>

                {importResult.errors.length > 0 && (
                  <div className="rounded-lg bg-red-50 p-4">
                    <p className="mb-2 text-sm font-medium text-red-800">
                      Errors:
                    </p>
                    <ul className="max-h-32 overflow-auto space-y-1 text-xs text-red-600">
                      {importResult.errors.map((err, i) => (
                        <li key={i}>• {err}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="flex justify-end">
                  <Button
                    onClick={() => {
                      setShowImport(false);
                      resetImport();
                    }}
                  >
                    Done
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
