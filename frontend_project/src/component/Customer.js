import { useEffect, useState } from "react";
import axios from "axios";
import { 
  UserPlus, 
  Phone, 
  MapPin, 
  Users, 
  Search, 
  Edit2, 
  Trash2, 
  X, 
  Check, 
  AlertCircle,
  Loader2,
  Filter,
  Download,
  Mail,
  UserCheck
} from "lucide-react";

function Customer() {
  const [customers, setCustomers] = useState([]);
  const [filteredCustomers, setFilteredCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [genderFilter, setGenderFilter] = useState("all");
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const [toast, setToast] = useState({ show: false, message: "", type: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [form, setForm] = useState({
    FirstName: "",
    LastName: "",
    Gender: "Male",
    Telephone: "",
    Address: "",
    Email: "",
  });

  const [formErrors, setFormErrors] = useState({});

  // Validation function
  const validateForm = () => {
    const errors = {};
    if (!form.FirstName.trim()) errors.FirstName = "First name is required";
    if (!form.LastName.trim()) errors.LastName = "Last name is required";
    if (!form.Telephone.trim()) {
      errors.Telephone = "Phone number is required";
    } else if (!/^\d{10,15}$/.test(form.Telephone.replace(/[\s-]/g, ""))) {
      errors.Telephone = "Invalid phone number (10-15 digits)";
    }
    if (form.Email && !/\S+@\S+\.\S+/.test(form.Email)) {
      errors.Email = "Invalid email address";
    }
    if (!form.Address.trim()) errors.Address = "Address is required";
    return errors;
  };

  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: "", type: "" }), 3000);
  };

  const loadCustomers = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:5000/customers");
      setCustomers(res.data);
      setFilteredCustomers(res.data);
    } catch (error) {
      console.error("Error loading customers:", error);
      showToast("Failed to load customers", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  // Filter customers based on search and gender filter
  useEffect(() => {
    let filtered = [...customers];
    
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(c => 
        c.FirstName?.toLowerCase().includes(term) ||
        c.LastName?.toLowerCase().includes(term) ||
        c.Telephone?.includes(term) ||
        c.Email?.toLowerCase().includes(term)
      );
    }
    
    if (genderFilter !== "all") {
      filtered = filtered.filter(c => c.Gender === genderFilter);
    }
    
    setFilteredCustomers(filtered);
  }, [searchTerm, genderFilter, customers]);

  const saveCustomer = async () => {
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      showToast("Please fix form errors", "error");
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingCustomer) {
        await axios.put(`http://localhost:5000/customers/${editingCustomer.CustomerID}`, form);
        showToast("Customer updated successfully!", "success");
      } else {
        await axios.post("http://localhost:5000/customers", form);
        showToast("Customer added successfully!", "success");
      }
      
      await loadCustomers();
      resetForm();
    } catch (error) {
      console.error("Error saving customer:", error);
      showToast("Failed to save customer", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setForm({
      FirstName: "",
      LastName: "",
      Gender: "Male",
      Telephone: "",
      Address: "",
      Email: "",
    });
    setFormErrors({});
    setEditingCustomer(null);
  };

  const handleEdit = (customer) => {
    setEditingCustomer(customer);
    setForm({
      FirstName: customer.FirstName || "",
      LastName: customer.LastName || "",
      Gender: customer.Gender || "Male",
      Telephone: customer.Telephone || "",
      Address: customer.Address || "",
      Email: customer.Email || "",
    });
    setFormErrors({});
    // Scroll to form
    document.getElementById("customer-form")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDelete = async () => {
    try {
      await axios.delete(`http://localhost:5000/customers/${showDeleteConfirm.CustomerID}`);
      showToast("Customer deleted successfully!", "success");
      await loadCustomers();
      setShowDeleteConfirm(null);
    } catch (error) {
      console.error("Error deleting customer:", error);
      showToast("Failed to delete customer", "error");
    }
  };

  const exportToCSV = () => {
    const headers = ["ID", "First Name", "Last Name", "Gender", "Phone", "Email", "Address"];
    const csvData = filteredCustomers.map(c => [
      c.CustomerID,
      c.FirstName,
      c.LastName,
      c.Gender,
      c.Telephone,
      c.Email || "",
      c.Address
    ]);
    
    const csvContent = [headers, ...csvData].map(row => row.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `customers_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Export completed!", "success");
  };

  const totalCustomers = customers.length;
  const maleCount = customers.filter(c => c.Gender === "Male").length;
  const femaleCount = customers.filter(c => c.Gender === "Female").length;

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

      {/* HEADER SECTION */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl shadow-lg p-6 text-white">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 p-3 rounded-xl">
              <Users size={28} />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Customer Management</h2>
              <p className="text-blue-100 text-sm mt-1">
                Manage your customer database efficiently
              </p>
            </div>
          </div>
          
          {/* Stats Cards */}
          <div className="flex gap-4">
            <div className="bg-white/10 backdrop-blur rounded-xl px-4 py-2 text-center">
              <p className="text-2xl font-bold">{totalCustomers}</p>
              <p className="text-xs text-blue-100">Total</p>
            </div>
            <div className="bg-white/10 backdrop-blur rounded-xl px-4 py-2 text-center">
              <p className="text-2xl font-bold">{maleCount}</p>
              <p className="text-xs text-blue-100">Male</p>
            </div>
            <div className="bg-white/10 backdrop-blur rounded-xl px-4 py-2 text-center">
              <p className="text-2xl font-bold">{femaleCount}</p>
              <p className="text-xs text-blue-100">Female</p>
            </div>
          </div>
        </div>
      </div>

      {/* FORM SECTION */}
      <div id="customer-form" className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <UserPlus size={20} className="text-blue-600 dark:text-blue-400" />
              <h3 className="font-semibold text-gray-800 dark:text-white">
                {editingCustomer ? "Edit Customer" : "Add New Customer"}
              </h3>
            </div>
            {editingCustomer && (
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2 mb-1">
                <UserCheck size={14} /> First Name <span className="text-red-500">*</span>
              </label>
              <input
                className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition dark:bg-gray-700 dark:border-gray-600 dark:text-white ${
                  formErrors.FirstName ? "border-red-500 ring-red-500" : "border-gray-300"
                }`}
                placeholder="Enter first name"
                value={form.FirstName}
                onChange={(e) => {
                  setForm({ ...form, FirstName: e.target.value });
                  if (formErrors.FirstName) setFormErrors({ ...formErrors, FirstName: "" });
                }}
              />
              {formErrors.FirstName && <p className="text-red-500 text-xs mt-1">{formErrors.FirstName}</p>}
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 block">
                Last Name <span className="text-red-500">*</span>
              </label>
              <input
                className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition dark:bg-gray-700 dark:border-gray-600 dark:text-white ${
                  formErrors.LastName ? "border-red-500" : "border-gray-300"
                }`}
                placeholder="Enter last name"
                value={form.LastName}
                onChange={(e) => {
                  setForm({ ...form, LastName: e.target.value });
                  if (formErrors.LastName) setFormErrors({ ...formErrors, LastName: "" });
                }}
              />
              {formErrors.LastName && <p className="text-red-500 text-xs mt-1">{formErrors.LastName}</p>}
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 block">Gender</label>
              <select
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                value={form.Gender}
                onChange={(e) => setForm({ ...form, Gender: e.target.value })}
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2 mb-1">
                <Phone size={14} /> Telephone <span className="text-red-500">*</span>
              </label>
              <input
                className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition dark:bg-gray-700 dark:border-gray-600 dark:text-white ${
                  formErrors.Telephone ? "border-red-500" : "border-gray-300"
                }`}
                placeholder="Enter phone number"
                value={form.Telephone}
                onChange={(e) => {
                  setForm({ ...form, Telephone: e.target.value });
                  if (formErrors.Telephone) setFormErrors({ ...formErrors, Telephone: "" });
                }}
              />
              {formErrors.Telephone && <p className="text-red-500 text-xs mt-1">{formErrors.Telephone}</p>}
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2 mb-1">
                <Mail size={14} /> Email
              </label>
              <input
                className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition dark:bg-gray-700 dark:border-gray-600 dark:text-white ${
                  formErrors.Email ? "border-red-500" : "border-gray-300"
                }`}
                placeholder="Enter email address"
                type="email"
                value={form.Email}
                onChange={(e) => {
                  setForm({ ...form, Email: e.target.value });
                  if (formErrors.Email) setFormErrors({ ...formErrors, Email: "" });
                }}
              />
              {formErrors.Email && <p className="text-red-500 text-xs mt-1">{formErrors.Email}</p>}
            </div>

            <div className="md:col-span-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2 mb-1">
                <MapPin size={14} /> Address <span className="text-red-500">*</span>
              </label>
              <input
                className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition dark:bg-gray-700 dark:border-gray-600 dark:text-white ${
                  formErrors.Address ? "border-red-500" : "border-gray-300"
                }`}
                placeholder="Enter full address"
                value={form.Address}
                onChange={(e) => {
                  setForm({ ...form, Address: e.target.value });
                  if (formErrors.Address) setFormErrors({ ...formErrors, Address: "" });
                }}
              />
              {formErrors.Address && <p className="text-red-500 text-xs mt-1">{formErrors.Address}</p>}
            </div>
          </div>

          <div className="flex gap-3 mt-6">
            <button
              onClick={saveCustomer}
              disabled={isSubmitting}
              className="flex-1 md:flex-none bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-3 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition flex items-center justify-center gap-2 font-medium disabled:opacity-50"
            >
              {isSubmitting ? <Loader2 size={18} className="animate-spin" /> : <UserPlus size={18} />}
              {editingCustomer ? "Update Customer" : "Save Customer"}
            </button>
            {editingCustomer && (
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

      {/* CUSTOMERS TABLE SECTION */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
        {/* Table Header with Search and Filters */}
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-2">
            <Users size={18} className="text-gray-500 dark:text-gray-400" />
            <h3 className="font-semibold text-gray-800 dark:text-white">Customer List</h3>
            <span className="text-xs bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded-full text-gray-600 dark:text-gray-300">
              {filteredCustomers.length} records
            </span>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Search */}
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search customers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm w-full sm:w-64 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            
            {/* Gender Filter */}
            <select
              value={genderFilter}
              onChange={(e) => setGenderFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option value="all">All Genders</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
            
            {/* Export Button */}
            <button
              onClick={exportToCSV}
              className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition text-sm"
            >
              <Download size={16} />
              Export CSV
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 size={32} className="animate-spin text-blue-500" />
            </div>
          ) : filteredCustomers.length === 0 ? (
            <div className="text-center py-12">
              <Users size={48} className="mx-auto text-gray-400 mb-3" />
              <p className="text-gray-500 dark:text-gray-400">No customers found</p>
              <button
                onClick={() => {
                  setSearchTerm("");
                  setGenderFilter("all");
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
                  <th className="p-4 font-semibold text-gray-600 dark:text-gray-300">First Name</th>
                  <th className="p-4 font-semibold text-gray-600 dark:text-gray-300">Last Name</th>
                  <th className="p-4 font-semibold text-gray-600 dark:text-gray-300">Gender</th>
                  <th className="p-4 font-semibold text-gray-600 dark:text-gray-300">Phone</th>
                  <th className="p-4 font-semibold text-gray-600 dark:text-gray-300">Email</th>
                  <th className="p-4 font-semibold text-gray-600 dark:text-gray-300">Address</th>
                  <th className="p-4 font-semibold text-gray-600 dark:text-gray-300 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCustomers.map((c, idx) => (
                  <tr
                    key={c.CustomerID}
                    className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition"
                  >
                    <td className="p-4 text-gray-700 dark:text-gray-300 font-mono text-xs">{c.CustomerID}</td>
                    <td className="p-4 font-medium text-gray-800 dark:text-white">{c.FirstName}</td>
                    <td className="p-4 text-gray-700 dark:text-gray-300">{c.LastName}</td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        c.Gender === "Male" ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300" : 
                        c.Gender === "Female" ? "bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-300" :
                        "bg-gray-100 text-gray-700"
                      }`}>
                        {c.Gender}
                      </span>
                    </td>
                    <td className="p-4 text-gray-700 dark:text-gray-300">{c.Telephone}</td>
                    <td className="p-4 text-gray-700 dark:text-gray-300">{c.Email || "-"}</td>
                    <td className="p-4 text-gray-700 dark:text-gray-300 max-w-xs truncate">{c.Address}</td>
                    <td className="p-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => handleEdit(c)}
                          className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition"
                          title="Edit"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => setShowDeleteConfirm(c)}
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
          <div className="bg-white dark:bg-gray-800 rounded-xl max-w-md w-full p-6 shadow-xl animate-in zoom-in-95">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                <Trash2 size={20} className="text-red-600 dark:text-red-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Confirm Delete</h3>
            </div>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              Are you sure you want to delete <strong>{showDeleteConfirm.FirstName} {showDeleteConfirm.LastName}</strong>? This action cannot be undone.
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

export default Customer;