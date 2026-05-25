import { useState, useEffect } from "react";
import axios from "axios";
import {
  ShoppingCart,
  User,
  Package,
  Hash,
  DollarSign,
  CreditCard,
  Plus,
  Trash2,
  RefreshCw,
  Download,
  Search,
  Filter,
  Check,
  AlertCircle,
  Loader2,
  Printer,
  Eye,
} from "lucide-react";

function Sale() {
  const [sales, setSales] = useState([]);
  const [filteredSales, setFilteredSales] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const [toast, setToast] = useState({ show: false, message: "", type: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [form, setForm] = useState({
    CustomerID: "",
    ProductCode: "",
    QuantitySold: "",
    UnitPrice: "",
    PaymentStatus: "Pending",
  });

  const [formErrors, setFormErrors] = useState({});
  const [totalAmount, setTotalAmount] = useState(0);

  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: "", type: "" }), 3000);
  };

  const loadSales = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:5000/sales");
      setSales(res.data);
      setFilteredSales(res.data);
    } catch (err) {
      console.log(err);
      showToast("Failed to load sales", "error");
    } finally {
      setLoading(false);
    }
  };

  const loadCustomers = async () => {
    try {
      const res = await axios.get("http://localhost:5000/customers");
      setCustomers(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  const loadProducts = async () => {
    try {
      const res = await axios.get("http://localhost:5000/products");
      setProducts(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    loadSales();
    loadCustomers();
    loadProducts();
  }, []);

  // Calculate total amount
  useEffect(() => {
    const qty = parseFloat(form.QuantitySold) || 0;
    const price = parseFloat(form.UnitPrice) || 0;
    setTotalAmount(qty * price);
  }, [form.QuantitySold, form.UnitPrice]);

  // Filter sales
  useEffect(() => {
    let filtered = [...sales];
    
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(s => 
        s.saleID?.toString().includes(term) ||
        s.CustomerID?.toString().includes(term) ||
        s.ProductCode?.toLowerCase().includes(term)
      );
    }
    
    if (statusFilter !== "all") {
      filtered = filtered.filter(s => s.PaymentStatus === statusFilter);
    }
    
    setFilteredSales(filtered);
  }, [searchTerm, statusFilter, sales]);

  const validateForm = () => {
    const errors = {};
    if (!form.CustomerID) errors.CustomerID = "Customer ID is required";
    if (!form.ProductCode) errors.ProductCode = "Product code is required";
    if (!form.QuantitySold || form.QuantitySold <= 0) errors.QuantitySold = "Valid quantity required";
    if (!form.UnitPrice || form.UnitPrice <= 0) errors.UnitPrice = "Valid unit price required";
    
    // Check stock availability
    const product = products.find(p => p.productCode === form.ProductCode);
    if (product && parseInt(form.QuantitySold) > parseInt(product.Quantity)) {
      errors.QuantitySold = `Only ${product.Quantity} units available in stock`;
    }
    
    return errors;
  };

  const save = async () => {
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      showToast("Please fix form errors", "error");
      return;
    }

    setIsSubmitting(true);
    try {
      const saleData = {
        ...form,
        TotalAmount: totalAmount,
        SaleDate: new Date().toISOString(),
      };
      
      await axios.post("http://localhost:5000/sales", saleData);
      showToast("Sale recorded successfully!", "success");
      
      await loadSales();
      await loadProducts(); // Refresh stock levels
      
      setForm({
        CustomerID: "",
        ProductCode: "",
        QuantitySold: "",
        UnitPrice: "",
        PaymentStatus: "Pending",
      });
      setFormErrors({});
      setTotalAmount(0);
    } catch (err) {
      console.log(err);
      showToast("Failed to save sale", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    try {
      await axios.delete(`http://localhost:5000/sales/${showDeleteConfirm.saleID}`);
      showToast("Sale deleted successfully!", "success");
      await loadSales();
      setShowDeleteConfirm(null);
    } catch (err) {
      console.log(err);
      showToast("Failed to delete sale", "error");
    }
  };

  const exportToCSV = () => {
    const headers = ["Sale ID", "Customer ID", "Product Code", "Quantity", "Unit Price", "Total", "Status", "Date"];
    const csvData = filteredSales.map(s => [
      s.saleID,
      s.CustomerID,
      s.ProductCode,
      s.QuantitySold,
      s.UnitPrice,
      s.TotalAmount,
      s.PaymentStatus,
      new Date(s.SaleDate || s.createdAt).toLocaleDateString()
    ]);
    
    const csvContent = [headers, ...csvData].map(row => row.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sales_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Export completed!", "success");
  };

  const getCustomerInfo = (customerId) => {
    const customer = customers.find(c => c.CustomerID == customerId);
    return customer ? `${customer.FirstName} ${customer.LastName}` : customerId;
  };

  // Statistics
  const totalRevenue = filteredSales.reduce((sum, s) => sum + (parseFloat(s.TotalAmount) || 0), 0);
  const paidCount = filteredSales.filter(s => s.PaymentStatus === "Paid").length;
  const pendingCount = filteredSales.filter(s => s.PaymentStatus === "Pending").length;

  return (
    <div className="p-4 md:p-6 space-y-6 bg-gray-50 dark:bg-gray-900 min-h-screen">
      
      {/* Toast Notification */}
      {toast.show && (
        <div className={`fixed top-20 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-lg shadow-lg ${
          toast.type === "success" ? "bg-green-500 text-white" : "bg-red-500 text-white"
        }`}>
          {toast.type === "success" ? <Check size={18} /> : <AlertCircle size={18} />}
          {toast.message}
        </div>
      )}

      {/* Header Section with Stats */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl shadow-lg p-6 text-white">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 p-3 rounded-xl">
              <ShoppingCart size={28} />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Sales Management</h2>
              <p className="text-blue-100 text-sm mt-1">
                Manage all sales transactions professionally
              </p>
            </div>
          </div>
          
          {/* Stats Cards */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-white/10 backdrop-blur rounded-xl px-3 py-2 text-center">
              <p className="text-2xl font-bold">${totalRevenue.toLocaleString()}</p>
              <p className="text-xs text-blue-100">Total Revenue</p>
            </div>
            <div className="bg-white/10 backdrop-blur rounded-xl px-3 py-2 text-center">
              <p className="text-2xl font-bold text-green-300">{paidCount}</p>
              <p className="text-xs text-blue-100">Paid</p>
            </div>
            <div className="bg-white/10 backdrop-blur rounded-xl px-3 py-2 text-center">
              <p className="text-2xl font-bold text-yellow-300">{pendingCount}</p>
              <p className="text-xs text-blue-100">Pending</p>
            </div>
          </div>
        </div>
      </div>

      {/* Form Section */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
          <div className="flex items-center gap-2">
            <Plus size={20} className="text-blue-600 dark:text-blue-400" />
            <h3 className="font-semibold text-gray-800 dark:text-white">New Sale Transaction</h3>
          </div>
        </div>
        
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {/* Customer ID */}
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2 mb-1">
                <User size={14} /> Customer ID <span className="text-red-500">*</span>
              </label>
              <select
                className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition dark:bg-gray-700 dark:border-gray-600 dark:text-white ${
                  formErrors.CustomerID ? "border-red-500" : "border-gray-300"
                }`}
                value={form.CustomerID}
                onChange={(e) => {
                  setForm({ ...form, CustomerID: e.target.value });
                  setFormErrors({ ...formErrors, CustomerID: "" });
                }}
              >
                <option value="">Select Customer</option>
                {customers.map(c => (
                  <option key={c.CustomerID} value={c.CustomerID}>
                    {c.CustomerID} - {c.FirstName} {c.LastName}
                  </option>
                ))}
              </select>
              {formErrors.CustomerID && <p className="text-red-500 text-xs mt-1">{formErrors.CustomerID}</p>}
            </div>

            {/* Product Code */}
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2 mb-1">
                <Package size={14} /> Product Code <span className="text-red-500">*</span>
              </label>
              <select
                className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition dark:bg-gray-700 dark:border-gray-600 dark:text-white ${
                  formErrors.ProductCode ? "border-red-500" : "border-gray-300"
                }`}
                value={form.ProductCode}
                onChange={(e) => {
                  const product = products.find(p => p.productCode === e.target.value);
                  setForm({ 
                    ...form, 
                    ProductCode: e.target.value,
                    UnitPrice: product ? product.Price : ""
                  });
                  setFormErrors({ ...formErrors, ProductCode: "" });
                }}
              >
                <option value="">Select Product</option>
                {products.map(p => (
                  <option key={p.productCode} value={p.productCode}>
                    {p.productCode} - {p.ProductName} (Stock: {p.Quantity})
                  </option>
                ))}
              </select>
              {formErrors.ProductCode && <p className="text-red-500 text-xs mt-1">{formErrors.ProductCode}</p>}
            </div>

            {/* Quantity Sold */}
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2 mb-1">
                <Hash size={14} /> Quantity Sold <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="1"
                className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition dark:bg-gray-700 dark:border-gray-600 dark:text-white ${
                  formErrors.QuantitySold ? "border-red-500" : "border-gray-300"
                }`}
                value={form.QuantitySold}
                onChange={(e) => {
                  setForm({ ...form, QuantitySold: e.target.value });
                  setFormErrors({ ...formErrors, QuantitySold: "" });
                }}
              />
              {formErrors.QuantitySold && <p className="text-red-500 text-xs mt-1">{formErrors.QuantitySold}</p>}
            </div>

            {/* Unit Price */}
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2 mb-1">
                <DollarSign size={14} /> Unit Price <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                step="0.01"
                className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition dark:bg-gray-700 dark:border-gray-600 dark:text-white ${
                  formErrors.UnitPrice ? "border-red-500" : "border-gray-300"
                }`}
                value={form.UnitPrice}
                onChange={(e) => {
                  setForm({ ...form, UnitPrice: e.target.value });
                  setFormErrors({ ...formErrors, UnitPrice: "" });
                }}
              />
              {formErrors.UnitPrice && <p className="text-red-500 text-xs mt-1">{formErrors.UnitPrice}</p>}
            </div>

            {/* Total Amount Display */}
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3 flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Total Amount:</span>
              <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">${totalAmount.toFixed(2)}</span>
            </div>

            {/* Payment Status */}
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2 mb-1">
                <CreditCard size={14} /> Payment Status
              </label>
              <select
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                value={form.PaymentStatus}
                onChange={(e) => setForm({ ...form, PaymentStatus: e.target.value })}
              >
                <option value="Pending">Pending</option>
                <option value="Paid">Paid</option>
              </select>
            </div>
          </div>

          <div className="flex gap-3 mt-6">
            <button
              onClick={save}
              disabled={isSubmitting}
              className="flex-1 md:flex-none bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-8 py-3 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition flex items-center justify-center gap-2 font-medium disabled:opacity-50"
            >
              {isSubmitting ? <Loader2 size={18} className="animate-spin" /> : <ShoppingCart size={18} />}
              Complete Sale
            </button>
          </div>
        </div>
      </div>

      {/* Sales Table Section */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
        {/* Table Header with Filters */}
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-2">
            <ShoppingCart size={18} className="text-gray-500 dark:text-gray-400" />
            <h3 className="font-semibold text-gray-800 dark:text-white">Sales History</h3>
            <span className="text-xs bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded-full text-gray-600 dark:text-gray-300">
              {filteredSales.length} transactions
            </span>
          </div>
          
          <div className="flex flex-wrap gap-3">
            {/* Search */}
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search sales..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm w-full sm:w-56 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            
            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option value="all">All Status</option>
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
            </select>
            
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
              onClick={loadSales}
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
              <Loader2 size={32} className="animate-spin text-blue-500" />
            </div>
          ) : filteredSales.length === 0 ? (
            <div className="text-center py-12">
              <ShoppingCart size={48} className="mx-auto text-gray-400 mb-3" />
              <p className="text-gray-500 dark:text-gray-400">No sales found</p>
              <button
                onClick={() => {
                  setSearchTerm("");
                  setStatusFilter("all");
                }}
                className="mt-3 text-blue-500 text-sm hover:underline"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-700/50">
                <tr className="text-left">
                  <th className="p-4 font-semibold text-gray-600 dark:text-gray-300">ID</th>
                  <th className="p-4 font-semibold text-gray-600 dark:text-gray-300">Customer</th>
                  <th className="p-4 font-semibold text-gray-600 dark:text-gray-300">Product</th>
                  <th className="p-4 font-semibold text-gray-600 dark:text-gray-300">Qty</th>
                  <th className="p-4 font-semibold text-gray-600 dark:text-gray-300">Unit Price</th>
                  <th className="p-4 font-semibold text-gray-600 dark:text-gray-300">Total</th>
                  <th className="p-4 font-semibold text-gray-600 dark:text-gray-300">Status</th>
                  <th className="p-4 font-semibold text-gray-600 dark:text-gray-300">Date</th>
                  <th className="p-4 font-semibold text-gray-600 dark:text-gray-300 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredSales.map((s) => (
                  <tr key={s.saleID} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition">
                    <td className="p-4 font-mono text-xs text-gray-700 dark:text-gray-300">#{s.saleID}</td>
                    <td className="p-4 font-medium text-gray-800 dark:text-white">{getCustomerInfo(s.CustomerID)}</td>
                    <td className="p-4 text-gray-700 dark:text-gray-300">{s.ProductCode}</td>
                    <td className="p-4 text-gray-700 dark:text-gray-300">{s.QuantitySold}</td>
                    <td className="p-4 text-gray-700 dark:text-gray-300">${parseFloat(s.UnitPrice).toFixed(2)}</td>
                    <td className="p-4 font-semibold text-blue-600 dark:text-blue-400">${parseFloat(s.TotalAmount).toFixed(2)}</td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        s.PaymentStatus === "Paid" 
                          ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" 
                          : "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"
                      }`}>
                        {s.PaymentStatus}
                      </span>
                    </td>
                    <td className="p-4 text-gray-500 text-xs">
                      {new Date(s.SaleDate || s.createdAt).toLocaleDateString()}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => setShowDeleteConfirm(s)}
                          className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition"
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                <Trash2 size={20} className="text-red-600 dark:text-red-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Confirm Delete</h3>
            </div>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              Are you sure you want to delete sale #{showDeleteConfirm.saleID}? This action cannot be undone.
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

export default Sale;