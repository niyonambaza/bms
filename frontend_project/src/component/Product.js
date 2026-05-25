import { useState, useEffect } from "react";
import axios from "axios";
import {
  Package,
  Tag,
  DollarSign,
  Hash,
  Truck,
  Plus,
  Search,
  Edit2,
  Trash2,
  X,
  Check,
  AlertCircle,
  Loader2,
  Filter,
  Download,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  RefreshCw,
  Layers,
  DollarSign as CurrencyIcon,
} from "lucide-react";

function Product() {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [lowStockFilter, setLowStockFilter] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const [toast, setToast] = useState({ show: false, message: "", type: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [categories, setCategories] = useState([]);

  const [form, setForm] = useState({
    productCode: "",
    ProductName: "",
    Category: "",
    Price: "",
    Quantity: "",
    Supplier: "",
    ReorderLevel: "10",
    Description: "",
  });

  const [formErrors, setFormErrors] = useState({});

  // Validation
  const validateForm = () => {
    const errors = {};
    if (!form.productCode.trim()) errors.productCode = "Product code is required";
    if (!form.ProductName.trim()) errors.ProductName = "Product name is required";
    if (!form.Category.trim()) errors.Category = "Category is required";
    if (!form.Price || form.Price <= 0) errors.Price = "Valid price is required";
    if (form.Quantity === "" || form.Quantity < 0) errors.Quantity = "Valid quantity is required";
    if (!form.Supplier.trim()) errors.Supplier = "Supplier is required";
    return errors;
  };

  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: "", type: "" }), 3000);
  };

  const loadProducts = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:5000/products");
      setProducts(res.data);
      // Extract unique categories
      const uniqueCategories = [...new Set(res.data.map(p => p.Category).filter(Boolean))];
      setCategories(uniqueCategories);
    } catch (error) {
      console.error("Error loading products:", error);
      showToast("Failed to load products", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  // Filter products
  useEffect(() => {
    let filtered = [...products];
    
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(p => 
        p.productCode?.toLowerCase().includes(term) ||
        p.ProductName?.toLowerCase().includes(term) ||
        p.Category?.toLowerCase().includes(term) ||
        p.Supplier?.toLowerCase().includes(term)
      );
    }
    
    if (categoryFilter !== "all") {
      filtered = filtered.filter(p => p.Category === categoryFilter);
    }
    
    if (lowStockFilter) {
      filtered = filtered.filter(p => parseInt(p.Quantity) <= parseInt(p.ReorderLevel || 10));
    }
    
    setFilteredProducts(filtered);
  }, [searchTerm, categoryFilter, lowStockFilter, products]);

  const saveProduct = async () => {
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      showToast("Please fix form errors", "error");
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingProduct) {
        await axios.put(`http://localhost:5000/products/${editingProduct.productCode}`, form);
        showToast("Product updated successfully!", "success");
      } else {
        await axios.post("http://localhost:5000/products", form);
        showToast("Product added successfully!", "success");
      }
      
      await loadProducts();
      resetForm();
    } catch (error) {
      console.error("Error saving product:", error);
      showToast("Failed to save product", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setForm({
      productCode: "",
      ProductName: "",
      Category: "",
      Price: "",
      Quantity: "",
      Supplier: "",
      ReorderLevel: "10",
      Description: "",
    });
    setFormErrors({});
    setEditingProduct(null);
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setForm({
      productCode: product.productCode || "",
      ProductName: product.ProductName || "",
      Category: product.Category || "",
      Price: product.Price || "",
      Quantity: product.Quantity || "",
      Supplier: product.Supplier || "",
      ReorderLevel: product.ReorderLevel || "10",
      Description: product.Description || "",
    });
    setFormErrors({});
    document.getElementById("product-form")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDelete = async () => {
    try {
      await axios.delete(`http://localhost:5000/products/${showDeleteConfirm.productCode}`);
      showToast("Product deleted successfully!", "success");
      await loadProducts();
      setShowDeleteConfirm(null);
    } catch (error) {
      console.error("Error deleting product:", error);
      showToast("Failed to delete product", "error");
    }
  };

  const exportToCSV = () => {
    const headers = ["Code", "Name", "Category", "Price", "Quantity", "Supplier", "Reorder Level", "Description"];
    const csvData = filteredProducts.map(p => [
      p.productCode,
      p.ProductName,
      p.Category,
      p.Price,
      p.Quantity,
      p.Supplier,
      p.ReorderLevel || "N/A",
      p.Description || ""
    ]);
    
    const csvContent = [headers, ...csvData].map(row => row.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `products_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Export completed!", "success");
  };

  // Statistics
  const totalProducts = products.length;
  const totalValue = products.reduce((sum, p) => sum + (parseFloat(p.Price) * parseInt(p.Quantity || 0)), 0);
  const lowStockCount = products.filter(p => parseInt(p.Quantity) <= parseInt(p.ReorderLevel || 10)).length;
  const outOfStockCount = products.filter(p => parseInt(p.Quantity) === 0).length;

  return (
    <div className="p-4 md:p-6 space-y-6 bg-gray-50 dark:bg-gray-900 min-h-screen">
      
      {/* Toast Notification */}
      {toast.show && (
        <div className={`fixed top-20 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-lg shadow-lg animate-in slide-in-from-top-2 ${
          toast.type === "success" ? "bg-green-500 text-white" : "bg-red-500 text-white"
        }`}>
          {toast.type === "success" ? <Check size={18} /> : <AlertCircle size={18} />}
          {toast.message}
        </div>
      )}

      {/* Header Section with Stats */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-2xl shadow-lg p-6 text-white">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 p-3 rounded-xl">
              <Package size={28} />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Product Management</h2>
              <p className="text-emerald-100 text-sm mt-1">
                Manage your inventory and track stock levels
              </p>
            </div>
          </div>
          
          {/* Stats Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-white/10 backdrop-blur rounded-xl px-3 py-2 text-center">
              <p className="text-2xl font-bold">{totalProducts}</p>
              <p className="text-xs text-emerald-100">Total Products</p>
            </div>
            <div className="bg-white/10 backdrop-blur rounded-xl px-3 py-2 text-center">
              <p className="text-2xl font-bold">${totalValue.toLocaleString()}</p>
              <p className="text-xs text-emerald-100">Inventory Value</p>
            </div>
            <div className="bg-white/10 backdrop-blur rounded-xl px-3 py-2 text-center">
              <p className="text-2xl font-bold text-yellow-300">{lowStockCount}</p>
              <p className="text-xs text-emerald-100">Low Stock</p>
            </div>
            <div className="bg-white/10 backdrop-blur rounded-xl px-3 py-2 text-center">
              <p className="text-2xl font-bold text-red-300">{outOfStockCount}</p>
              <p className="text-xs text-emerald-100">Out of Stock</p>
            </div>
          </div>
        </div>
      </div>

      {/* Form Section */}
      <div id="product-form" className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Plus size={20} className="text-emerald-600 dark:text-emerald-400" />
              <h3 className="font-semibold text-gray-800 dark:text-white">
                {editingProduct ? "Edit Product" : "Add New Product"}
              </h3>
            </div>
            {editingProduct && (
              <button
                onClick={resetForm}
                className="text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 flex items-center gap-1"
              >
                <X size={14} /> Cancel Edit
              </button>
            )}
          </div>
        </div>
        
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2 mb-1">
                <Hash size={14} /> Product Code <span className="text-red-500">*</span>
              </label>
              <input
                className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none transition dark:bg-gray-700 dark:border-gray-600 dark:text-white ${
                  formErrors.productCode ? "border-red-500" : "border-gray-300"
                }`}
                placeholder="Enter product code"
                value={form.productCode}
                onChange={(e) => {
                  setForm({ ...form, productCode: e.target.value });
                  if (formErrors.productCode) setFormErrors({ ...formErrors, productCode: "" });
                }}
                disabled={!!editingProduct}
              />
              {formErrors.productCode && <p className="text-red-500 text-xs mt-1">{formErrors.productCode}</p>}
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 block">
                Product Name <span className="text-red-500">*</span>
              </label>
              <input
                className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none transition dark:bg-gray-700 dark:border-gray-600 dark:text-white ${
                  formErrors.ProductName ? "border-red-500" : "border-gray-300"
                }`}
                placeholder="Enter product name"
                value={form.ProductName}
                onChange={(e) => {
                  setForm({ ...form, ProductName: e.target.value });
                  if (formErrors.ProductName) setFormErrors({ ...formErrors, ProductName: "" });
                }}
              />
              {formErrors.ProductName && <p className="text-red-500 text-xs mt-1">{formErrors.ProductName}</p>}
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2 mb-1">
                <Tag size={14} /> Category <span className="text-red-500">*</span>
              </label>
              <input
                className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none transition dark:bg-gray-700 dark:border-gray-600 dark:text-white ${
                  formErrors.Category ? "border-red-500" : "border-gray-300"
                }`}
                placeholder="Enter category"
                value={form.Category}
                onChange={(e) => {
                  setForm({ ...form, Category: e.target.value });
                  if (formErrors.Category) setFormErrors({ ...formErrors, Category: "" });
                }}
                list="categories"
              />
              <datalist id="categories">
                {categories.map(cat => <option key={cat} value={cat} />)}
              </datalist>
              {formErrors.Category && <p className="text-red-500 text-xs mt-1">{formErrors.Category}</p>}
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2 mb-1">
                <DollarSign size={14} /> Price <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                step="0.01"
                className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none transition dark:bg-gray-700 dark:border-gray-600 dark:text-white ${
                  formErrors.Price ? "border-red-500" : "border-gray-300"
                }`}
                placeholder="0.00"
                value={form.Price}
                onChange={(e) => {
                  setForm({ ...form, Price: e.target.value });
                  if (formErrors.Price) setFormErrors({ ...formErrors, Price: "" });
                }}
              />
              {formErrors.Price && <p className="text-red-500 text-xs mt-1">{formErrors.Price}</p>}
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2 mb-1">
                <Layers size={14} /> Quantity <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none transition dark:bg-gray-700 dark:border-gray-600 dark:text-white ${
                  formErrors.Quantity ? "border-red-500" : "border-gray-300"
                }`}
                placeholder="0"
                value={form.Quantity}
                onChange={(e) => {
                  setForm({ ...form, Quantity: e.target.value });
                  if (formErrors.Quantity) setFormErrors({ ...formErrors, Quantity: "" });
                }}
              />
              {formErrors.Quantity && <p className="text-red-500 text-xs mt-1">{formErrors.Quantity}</p>}
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2 mb-1">
                <Truck size={14} /> Supplier <span className="text-red-500">*</span>
              </label>
              <input
                className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none transition dark:bg-gray-700 dark:border-gray-600 dark:text-white ${
                  formErrors.Supplier ? "border-red-500" : "border-gray-300"
                }`}
                placeholder="Enter supplier name"
                value={form.Supplier}
                onChange={(e) => {
                  setForm({ ...form, Supplier: e.target.value });
                  if (formErrors.Supplier) setFormErrors({ ...formErrors, Supplier: "" });
                }}
              />
              {formErrors.Supplier && <p className="text-red-500 text-xs mt-1">{formErrors.Supplier}</p>}
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 block">
                Reorder Level
              </label>
              <input
                type="number"
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                placeholder="Min stock alert"
                value={form.ReorderLevel}
                onChange={(e) => setForm({ ...form, ReorderLevel: e.target.value })}
              />
            </div>

            <div className="md:col-span-2 lg:col-span-3">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 block">
                Description
              </label>
              <textarea
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                rows="2"
                placeholder="Product description (optional)"
                value={form.Description}
                onChange={(e) => setForm({ ...form, Description: e.target.value })}
              />
            </div>
          </div>

          <div className="flex gap-3 mt-6">
            <button
              onClick={saveProduct}
              disabled={isSubmitting}
              className="flex-1 md:flex-none bg-gradient-to-r from-emerald-600 to-teal-600 text-white px-6 py-3 rounded-lg hover:from-emerald-700 hover:to-teal-700 transition flex items-center justify-center gap-2 font-medium disabled:opacity-50"
            >
              {isSubmitting ? <Loader2 size={18} className="animate-spin" /> : <Plus size={18} />}
              {editingProduct ? "Update Product" : "Save Product"}
            </button>
            {editingProduct && (
              <button
                onClick={resetForm}
                className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Products Table Section */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
        {/* Table Header with Filters */}
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-2">
            <Package size={18} className="text-gray-500 dark:text-gray-400" />
            <h3 className="font-semibold text-gray-800 dark:text-white">Product Inventory</h3>
            <span className="text-xs bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded-full text-gray-600 dark:text-gray-300">
              {filteredProducts.length} products
            </span>
          </div>
          
          <div className="flex flex-wrap gap-3">
            {/* Search */}
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm w-full sm:w-64 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
            
            {/* Category Filter */}
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
            >
              <option value="all">All Categories</option>
              {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>
            
            {/* Low Stock Filter */}
            <button
              onClick={() => setLowStockFilter(!lowStockFilter)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition ${
                lowStockFilter 
                  ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400" 
                  : "border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700"
              }`}
            >
              <AlertTriangle size={14} />
              Low Stock
            </button>
            
            {/* Export Button */}
            <button
              onClick={exportToCSV}
              className="flex items-center gap-2 px-3 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition text-sm"
            >
              <Download size={14} />
              Export
            </button>
            
            {/* Refresh Button */}
            <button
              onClick={loadProducts}
              className="flex items-center gap-2 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition text-sm"
            >
              <RefreshCw size={14} />
              Refresh
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 size={32} className="animate-spin text-emerald-500" />
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="text-center py-12">
              <Package size={48} className="mx-auto text-gray-400 mb-3" />
              <p className="text-gray-500 dark:text-gray-400">No products found</p>
              <button
                onClick={() => {
                  setSearchTerm("");
                  setCategoryFilter("all");
                  setLowStockFilter(false);
                }}
                className="mt-3 text-emerald-500 text-sm hover:underline"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-700/50">
                <tr className="text-left">
                  <th className="p-4 font-semibold text-gray-600 dark:text-gray-300">Code</th>
                  <th className="p-4 font-semibold text-gray-600 dark:text-gray-300">Name</th>
                  <th className="p-4 font-semibold text-gray-600 dark:text-gray-300">Category</th>
                  <th className="p-4 font-semibold text-gray-600 dark:text-gray-300">Price</th>
                  <th className="p-4 font-semibold text-gray-600 dark:text-gray-300">Stock</th>
                  <th className="p-4 font-semibold text-gray-600 dark:text-gray-300">Supplier</th>
                  <th className="p-4 font-semibold text-gray-600 dark:text-gray-300 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((p) => {
                  const quantity = parseInt(p.Quantity) || 0;
                  const reorderLevel = parseInt(p.ReorderLevel) || 10;
                  const isLowStock = quantity <= reorderLevel && quantity > 0;
                  const isOutOfStock = quantity === 0;
                  
                  return (
                    <tr
                      key={p.productCode}
                      className={`border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition ${
                        isLowStock ? "bg-yellow-50/50 dark:bg-yellow-900/10" : ""
                      }`}
                    >
                      <td className="p-4 font-mono text-xs text-gray-700 dark:text-gray-300">{p.productCode}</td>
                      <td className="p-4 font-medium text-gray-800 dark:text-white">{p.ProductName}</td>
                      <td className="p-4">
                        <span className="px-2 py-1 rounded-full text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
                          {p.Category}
                        </span>
                      </td>
                      <td className="p-4 font-semibold text-emerald-600 dark:text-emerald-400">${parseFloat(p.Price).toFixed(2)}</td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <span className={`font-medium ${
                            isOutOfStock ? "text-red-600" : isLowStock ? "text-yellow-600" : "text-green-600"
                          }`}>
                            {quantity}
                          </span>
                          {isLowStock && !isOutOfStock && (
                            <span className="text-xs bg-yellow-100 text-yellow-700 px-1.5 py-0.5 rounded-full flex items-center gap-1">
                              <TrendingDown size={10} /> Low
                            </span>
                          )}
                          {isOutOfStock && (
                            <span className="text-xs bg-red-100 text-red-700 px-1.5 py-0.5 rounded-full flex items-center gap-1">
                              <AlertCircle size={10} /> Out
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="p-4 text-gray-700 dark:text-gray-300">{p.Supplier}</td>
                      <td className="p-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleEdit(p)}
                            className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition"
                            title="Edit"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button
                            onClick={() => setShowDeleteConfirm(p)}
                            className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition"
                            title="Delete"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl max-w-md w-full p-6 shadow-xl animate-in zoom-in-95">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                <Trash2 size={20} className="text-red-600 dark:text-red-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Confirm Delete</h3>
            </div>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              Are you sure you want to delete <strong>{showDeleteConfirm.ProductName}</strong>? This action cannot be undone.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowDeleteConfirm(null)}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Product;