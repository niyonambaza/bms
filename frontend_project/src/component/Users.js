import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Users,
  UserPlus,
  Edit2,
  Trash2,
  Search,
  Filter,
  RefreshCw,
  Download,
  Shield,
  UserCheck,
  UserX,
  Lock,
  Mail,
  Phone,
  Calendar,
  X,
  Check,
  AlertCircle,
  Loader2,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

function UsersPage() {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const [toast, setToast] = useState({ show: false, message: "", type: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [expandedRows, setExpandedRows] = useState({});

  const [form, setForm] = useState({
    Username: "",
    Password: "",
    Email: "",
    Phone: "",
    Role: "user",
    FullName: "",
  });

  const [editForm, setEditForm] = useState({
    UserID: "",
    Username: "",
    Email: "",
    Phone: "",
    Role: "",
    FullName: "",
  });

  const [formErrors, setFormErrors] = useState({});

  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: "", type: "" }), 3000);
  };

  const loadUsers = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:5000/users");
      setUsers(res.data);
      setFilteredUsers(res.data);
    } catch (err) {
      console.log(err);
      showToast("Failed to load users", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  // Filter users
  useEffect(() => {
    let filtered = [...users];
    
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(u => 
        u.Username?.toLowerCase().includes(term) ||
        u.Email?.toLowerCase().includes(term) ||
        u.FullName?.toLowerCase().includes(term) ||
        u.UserID?.toString().includes(term)
      );
    }
    
    if (roleFilter !== "all") {
      filtered = filtered.filter(u => u.Role === roleFilter);
    }
    
    setFilteredUsers(filtered);
  }, [searchTerm, roleFilter, users]);

  const validateForm = () => {
    const errors = {};
    if (!form.Username.trim()) errors.Username = "Username is required";
    if (!form.Password) {
      errors.Password = "Password is required";
    } else if (form.Password.length < 6) {
      errors.Password = "Password must be at least 6 characters";
    }
    if (!form.Email.trim()) {
      errors.Email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(form.Email)) {
      errors.Email = "Invalid email address";
    }
    if (!form.FullName.trim()) errors.FullName = "Full name is required";
    return errors;
  };

  const validateEditForm = () => {
    const errors = {};
    if (!editForm.Username.trim()) errors.Username = "Username is required";
    if (!editForm.Email.trim()) {
      errors.Email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(editForm.Email)) {
      errors.Email = "Invalid email address";
    }
    if (!editForm.FullName.trim()) errors.FullName = "Full name is required";
    return errors;
  };

  const addUser = async () => {
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      showToast("Please fix form errors", "error");
      return;
    }

    setIsSubmitting(true);
    try {
      await axios.post("http://localhost:5000/users", form);
      showToast("User added successfully!", "success");
      await loadUsers();
      setShowAddModal(false);
      resetForm();
    } catch (err) {
      console.log(err);
      showToast("Failed to add user", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const updateUser = async () => {
    const errors = validateEditForm();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      showToast("Please fix form errors", "error");
      return;
    }

    setIsSubmitting(true);
    try {
      await axios.put(`http://localhost:5000/users/${editForm.UserID}`, editForm);
      showToast("User updated successfully!", "success");
      await loadUsers();
      setShowEditModal(false);
      setEditForm({ UserID: "", Username: "", Email: "", Phone: "", Role: "", FullName: "" });
    } catch (err) {
      console.log(err);
      showToast("Failed to update user", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const deleteUser = async () => {
    try {
      await axios.delete(`http://localhost:5000/users/${showDeleteConfirm.UserID}`);
      showToast("User deleted successfully!", "success");
      await loadUsers();
      setShowDeleteConfirm(null);
    } catch (err) {
      console.log(err);
      showToast("Failed to delete user", "error");
    }
  };

  const resetForm = () => {
    setForm({
      Username: "",
      Password: "",
      Email: "",
      Phone: "",
      Role: "user",
      FullName: "",
    });
    setFormErrors({});
  };

  const handleEdit = (user) => {
    setEditForm({
      UserID: user.UserID,
      Username: user.Username,
      Email: user.Email || "",
      Phone: user.Phone || "",
      Role: user.Role,
      FullName: user.FullName || "",
    });
    setFormErrors({});
    setShowEditModal(true);
  };

  const toggleRowExpand = (userId) => {
    setExpandedRows(prev => ({ ...prev, [userId]: !prev[userId] }));
  };

  const exportToCSV = () => {
    const headers = ["User ID", "Username", "Full Name", "Email", "Phone", "Role", "Status"];
    const csvData = filteredUsers.map(u => [
      u.UserID,
      u.Username,
      u.FullName || "",
      u.Email || "",
      u.Phone || "",
      u.Role,
      "Active"
    ]);
    
    const csvContent = [headers, ...csvData].map(row => row.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `users_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Export completed!", "success");
  };

  // Statistics
  const totalUsers = users.length;
  const adminCount = users.filter(u => u.Role === "admin").length;
  const userCount = users.filter(u => u.Role === "user").length;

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
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl shadow-lg p-6 text-white">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 p-3 rounded-xl">
              <Users size={28} />
            </div>
            <div>
              <h2 className="text-2xl font-bold">User Management</h2>
              <p className="text-indigo-100 text-sm mt-1">
                Manage system users, roles, and permissions
              </p>
            </div>
          </div>
          
          {/* Stats Cards */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-white/10 backdrop-blur rounded-xl px-3 py-2 text-center">
              <p className="text-2xl font-bold">{totalUsers}</p>
              <p className="text-xs text-indigo-100">Total Users</p>
            </div>
            <div className="bg-white/10 backdrop-blur rounded-xl px-3 py-2 text-center">
              <p className="text-2xl font-bold text-yellow-300">{adminCount}</p>
              <p className="text-xs text-indigo-100">Admins</p>
            </div>
            <div className="bg-white/10 backdrop-blur rounded-xl px-3 py-2 text-center">
              <p className="text-2xl font-bold text-green-300">{userCount}</p>
              <p className="text-xs text-indigo-100">Regular Users</p>
            </div>
          </div>
        </div>
      </div>

      {/* Users Table Section */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
        {/* Table Header with Filters and Actions */}
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-2">
            <Users size={18} className="text-gray-500 dark:text-gray-400" />
            <h3 className="font-semibold text-gray-800 dark:text-white">System Users</h3>
            <span className="text-xs bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded-full text-gray-600 dark:text-gray-300">
              {filteredUsers.length} users
            </span>
          </div>
          
          <div className="flex flex-wrap gap-3">
            {/* Search */}
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm w-full sm:w-56 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
            
            {/* Role Filter */}
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
            >
              <option value="all">All Roles</option>
              <option value="admin">Admin</option>
              <option value="user">User</option>
            </select>
            
            {/* Add User Button */}
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition text-sm"
            >
              <UserPlus size={16} />
              Add User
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
              onClick={loadUsers}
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
              <Loader2 size={32} className="animate-spin text-indigo-500" />
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="text-center py-12">
              <Users size={48} className="mx-auto text-gray-400 mb-3" />
              <p className="text-gray-500 dark:text-gray-400">No users found</p>
              <button
                onClick={() => {
                  setSearchTerm("");
                  setRoleFilter("all");
                }}
                className="mt-3 text-indigo-500 text-sm hover:underline"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-700/50">
                <tr className="text-left">
                  <th className="p-4 font-semibold text-gray-600 dark:text-gray-300 w-8"></th>
                  <th className="p-4 font-semibold text-gray-600 dark:text-gray-300">ID</th>
                  <th className="p-4 font-semibold text-gray-600 dark:text-gray-300">Username</th>
                  <th className="p-4 font-semibold text-gray-600 dark:text-gray-300">Full Name</th>
                  <th className="p-4 font-semibold text-gray-600 dark:text-gray-300">Email</th>
                  <th className="p-4 font-semibold text-gray-600 dark:text-gray-300">Phone</th>
                  <th className="p-4 font-semibold text-gray-600 dark:text-gray-300">Role</th>
                  <th className="p-4 font-semibold text-gray-600 dark:text-gray-300 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => (
                  <React.Fragment key={u.UserID}>
                    <tr className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition">
                      <td className="p-4" onClick={() => toggleRowExpand(u.UserID)}>
                        {expandedRows[u.UserID] ? <ChevronUp size={16} className="cursor-pointer" /> : <ChevronDown size={16} className="cursor-pointer" />}
                      </td>
                      <td className="p-4 font-mono text-xs text-gray-700 dark:text-gray-300">{u.UserID}</td>
                      <td className="p-4 font-medium text-gray-800 dark:text-white">
                        <div className="flex items-center gap-2">
                          <UserCheck size={14} className="text-gray-400" />
                          {u.Username}
                        </div>
                      </td>
                      <td className="p-4 text-gray-700 dark:text-gray-300">{u.FullName || "-"}</td>
                      <td className="p-4 text-gray-700 dark:text-gray-300">{u.Email || "-"}</td>
                      <td className="p-4 text-gray-700 dark:text-gray-300">{u.Phone || "-"}</td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          u.Role === "admin" 
                            ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" 
                            : "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                        }`}>
                          <Shield size={10} className="inline mr-1" />
                          {u.Role}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleEdit(u)}
                            className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition"
                            title="Edit"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button
                            onClick={() => setShowDeleteConfirm(u)}
                            className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition"
                            title="Delete"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                    {expandedRows[u.UserID] && (
                      <tr className="bg-gray-50 dark:bg-gray-700/30">
                        <td colSpan="8" className="p-4">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                            <div className="flex items-center gap-2">
                              <Calendar size={14} className="text-gray-400" />
                              <span className="text-gray-500">Joined:</span>
                              <span className="font-medium">{new Date(u.CreatedAt || Date.now()).toLocaleDateString()}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Lock size={14} className="text-gray-400" />
                              <span className="text-gray-500">Last Login:</span>
                              <span className="font-medium">{u.LastLogin ? new Date(u.LastLogin).toLocaleDateString() : "Never"}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <UserCheck size={14} className="text-gray-400" />
                              <span className="text-gray-500">Status:</span>
                              <span className="font-medium text-green-600">Active</span>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Add User Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <UserPlus size={20} className="text-indigo-600" />
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Add New User</h3>
              </div>
              <button onClick={() => setShowAddModal(false)} className="p-1 hover:bg-gray-100 rounded-lg">
                <X size={20} />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Username *</label>
                <input
                  type="text"
                  className={`w-full mt-1 p-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none dark:bg-gray-700 dark:border-gray-600 ${
                    formErrors.Username ? "border-red-500" : "border-gray-300"
                  }`}
                  value={form.Username}
                  onChange={(e) => {
                    setForm({ ...form, Username: e.target.value });
                    setFormErrors({ ...formErrors, Username: "" });
                  }}
                />
                {formErrors.Username && <p className="text-red-500 text-xs mt-1">{formErrors.Username}</p>}
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Full Name *</label>
                <input
                  type="text"
                  className={`w-full mt-1 p-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none dark:bg-gray-700 dark:border-gray-600 ${
                    formErrors.FullName ? "border-red-500" : "border-gray-300"
                  }`}
                  value={form.FullName}
                  onChange={(e) => {
                    setForm({ ...form, FullName: e.target.value });
                    setFormErrors({ ...formErrors, FullName: "" });
                  }}
                />
                {formErrors.FullName && <p className="text-red-500 text-xs mt-1">{formErrors.FullName}</p>}
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-1">
                  <Mail size={14} /> Email *
                </label>
                <input
                  type="email"
                  className={`w-full mt-1 p-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none dark:bg-gray-700 dark:border-gray-600 ${
                    formErrors.Email ? "border-red-500" : "border-gray-300"
                  }`}
                  value={form.Email}
                  onChange={(e) => {
                    setForm({ ...form, Email: e.target.value });
                    setFormErrors({ ...formErrors, Email: "" });
                  }}
                />
                {formErrors.Email && <p className="text-red-500 text-xs mt-1">{formErrors.Email}</p>}
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-1">
                  <Phone size={14} /> Phone
                </label>
                <input
                  type="tel"
                  className="w-full mt-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none dark:bg-gray-700 dark:border-gray-600"
                  value={form.Phone}
                  onChange={(e) => setForm({ ...form, Phone: e.target.value })}
                />
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-1">
                  <Lock size={14} /> Password *
                </label>
                <input
                  type="password"
                  className={`w-full mt-1 p-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none dark:bg-gray-700 dark:border-gray-600 ${
                    formErrors.Password ? "border-red-500" : "border-gray-300"
                  }`}
                  value={form.Password}
                  onChange={(e) => {
                    setForm({ ...form, Password: e.target.value });
                    setFormErrors({ ...formErrors, Password: "" });
                  }}
                />
                {formErrors.Password && <p className="text-red-500 text-xs mt-1">{formErrors.Password}</p>}
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Role</label>
                <select
                  className="w-full mt-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none dark:bg-gray-700 dark:border-gray-600"
                  value={form.Role}
                  onChange={(e) => setForm({ ...form, Role: e.target.value })}
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>
            
            <div className="flex gap-3 mt-6">
              <button
                onClick={addUser}
                disabled={isSubmitting}
                className="flex-1 bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 transition flex items-center justify-center gap-2"
              >
                {isSubmitting ? <Loader2 size={18} className="animate-spin" /> : <UserPlus size={18} />}
                Add User
              </button>
              <button
                onClick={() => setShowAddModal(false)}
                className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Edit2 size={20} className="text-blue-600" />
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Edit User</h3>
              </div>
              <button onClick={() => setShowEditModal(false)} className="p-1 hover:bg-gray-100 rounded-lg">
                <X size={20} />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Username *</label>
                <input
                  type="text"
                  className={`w-full mt-1 p-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none dark:bg-gray-700 dark:border-gray-600 ${
                    formErrors.Username ? "border-red-500" : "border-gray-300"
                  }`}
                  value={editForm.Username}
                  onChange={(e) => {
                    setEditForm({ ...editForm, Username: e.target.value });
                    setFormErrors({ ...formErrors, Username: "" });
                  }}
                />
                {formErrors.Username && <p className="text-red-500 text-xs mt-1">{formErrors.Username}</p>}
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Full Name *</label>
                <input
                  type="text"
                  className={`w-full mt-1 p-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none dark:bg-gray-700 dark:border-gray-600 ${
                    formErrors.FullName ? "border-red-500" : "border-gray-300"
                  }`}
                  value={editForm.FullName}
                  onChange={(e) => {
                    setEditForm({ ...editForm, FullName: e.target.value });
                    setFormErrors({ ...formErrors, FullName: "" });
                  }}
                />
                {formErrors.FullName && <p className="text-red-500 text-xs mt-1">{formErrors.FullName}</p>}
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-1">
                  <Mail size={14} /> Email *
                </label>
                <input
                  type="email"
                  className={`w-full mt-1 p-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none dark:bg-gray-700 dark:border-gray-600 ${
                    formErrors.Email ? "border-red-500" : "border-gray-300"
                  }`}
                  value={editForm.Email}
                  onChange={(e) => {
                    setEditForm({ ...editForm, Email: e.target.value });
                    setFormErrors({ ...formErrors, Email: "" });
                  }}
                />
                {formErrors.Email && <p className="text-red-500 text-xs mt-1">{formErrors.Email}</p>}
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-1">
                  <Phone size={14} /> Phone
                </label>
                <input
                  type="tel"
                  className="w-full mt-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none dark:bg-gray-700 dark:border-gray-600"
                  value={editForm.Phone}
                  onChange={(e) => setEditForm({ ...editForm, Phone: e.target.value })}
                />
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Role</label>
                <select
                  className="w-full mt-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none dark:bg-gray-700 dark:border-gray-600"
                  value={editForm.Role}
                  onChange={(e) => setEditForm({ ...editForm, Role: e.target.value })}
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>
            
            <div className="flex gap-3 mt-6">
              <button
                onClick={updateUser}
                disabled={isSubmitting}
                className="flex-1 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition flex items-center justify-center gap-2"
              >
                {isSubmitting ? <Loader2 size={18} className="animate-spin" /> : <Check size={18} />}
                Update User
              </button>
              <button
                onClick={() => setShowEditModal(false)}
                className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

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
              Are you sure you want to delete user <strong>{showDeleteConfirm.Username}</strong>? This action cannot be undone.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowDeleteConfirm(null)}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition"
              >
                Cancel
              </button>
              <button
                onClick={deleteUser}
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

export default UsersPage;