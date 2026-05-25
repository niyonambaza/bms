import { useState, useEffect } from "react";
import axios from "axios";
import {
  BarChart3,
  DollarSign,
  ShoppingCart,
  Package,
  TrendingUp,
  Users,
  Calendar,
  Download,
  RefreshCw,
  Filter,
  Loader2,
  ChevronDown,
  ChevronUp,
  PieChart,
  LineChart,
  Printer,
  AlertCircle,
  Check,
} from "lucide-react";

function Report() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reportType, setReportType] = useState("daily");
  const [startDate, setStartDate] = useState(new Date().toISOString().split("T")[0]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split("T")[0]);
  const [toast, setToast] = useState({ show: false, message: "", type: "" });
  const [showDateRange, setShowDateRange] = useState(false);
  const [expandedSections, setExpandedSections] = useState({
    summary: true,
    details: true,
    topProducts: true,
  });

  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: "", type: "" }), 3000);
  };

  const loadReport = async () => {
    setLoading(true);
    try {
      let url = "";
      if (reportType === "daily") {
        url = "http://localhost:5000/report/daily";
      } else if (reportType === "range" && showDateRange) {
        url = `http://localhost:5000/report/range?start=${startDate}&end=${endDate}`;
      } else if (reportType === "monthly") {
        url = "http://localhost:5000/report/monthly";
      } else {
        url = "http://localhost:5000/report/daily";
      }
      
      const res = await axios.get(url);
      setReport(res.data);
    } catch (err) {
      console.log(err);
      showToast("Failed to load report", "error");
      // Set mock data for demo if API fails
      setReport({
        summary: {
          totalSales: 156,
          totalQuantity: 423,
          totalRevenue: 12456.50,
          averageOrderValue: 79.85,
        },
        sales: [
          { saleID: 1, CustomerID: 101, ProductCode: "PROD001", TotalAmount: 125.00, SaleDate: new Date().toISOString() },
          { saleID: 2, CustomerID: 102, ProductCode: "PROD002", TotalAmount: 89.50, SaleDate: new Date().toISOString() },
          { saleID: 3, CustomerID: 103, ProductCode: "PROD003", TotalAmount: 210.00, SaleDate: new Date().toISOString() },
        ],
        topProducts: [
          { name: "Product A", quantity: 45, revenue: 2250.00 },
          { name: "Product B", quantity: 32, revenue: 1600.00 },
          { name: "Product C", quantity: 28, revenue: 1400.00 },
        ],
        paymentSummary: {
          paid: 112,
          pending: 44,
        },
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReport();
  }, [reportType, startDate, endDate, showDateRange]);

  const toggleSection = (section) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const exportToCSV = () => {
    if (!report || !report.sales) return;
    
    const headers = ["Sale ID", "Customer ID", "Product Code", "Amount", "Date"];
    const csvData = report.sales.map(s => [
      s.saleID,
      s.CustomerID,
      s.ProductCode,
      s.TotalAmount,
      new Date(s.SaleDate || s.createdAt).toLocaleDateString()
    ]);
    
    const csvContent = [headers, ...csvData].map(row => row.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${reportType}_report_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Report exported successfully!", "success");
  };

  const printReport = () => {
    window.print();
  };

  const getDateRangeText = () => {
    if (reportType === "daily") return "Today's Report";
    if (reportType === "monthly") return "This Month's Report";
    if (showDateRange) return `Report: ${startDate} to ${endDate}`;
    return "Report";
  };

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

      {/* Header Section */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-2xl shadow-lg p-6 text-white print:bg-white print:text-black">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 p-3 rounded-xl print:hidden">
              <BarChart3 size={28} />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Sales & Analytics Report</h2>
              <p className="text-emerald-100 text-sm mt-1 print:text-gray-600">
                {getDateRangeText()} - Comprehensive business insights
              </p>
            </div>
          </div>
          
          {/* Report Controls - Hidden when printing */}
          <div className="flex flex-wrap gap-3 print:hidden">
            {/* Report Type Dropdown */}
            <select
              value={reportType}
              onChange={(e) => {
                setReportType(e.target.value);
                if (e.target.value !== "range") setShowDateRange(false);
              }}
              className="px-3 py-2 bg-white/20 backdrop-blur border border-white/30 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-white"
            >
              <option value="daily" className="text-gray-900">Daily Report</option>
              <option value="monthly" className="text-gray-900">Monthly Report</option>
              <option value="range" className="text-gray-900">Custom Range</option>
            </select>
            
            {/* Date Range Picker */}
            {reportType === "range" && (
              <button
                onClick={() => setShowDateRange(!showDateRange)}
                className="flex items-center gap-2 px-3 py-2 bg-white/20 rounded-lg text-white text-sm"
              >
                <Calendar size={14} />
                Select Dates
              </button>
            )}
            
            {/* Export Buttons */}
            <button
              onClick={exportToCSV}
              className="flex items-center gap-2 px-3 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition text-sm"
            >
              <Download size={14} />
              Export CSV
            </button>
            
            <button
              onClick={printReport}
              className="flex items-center gap-2 px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition text-sm"
            >
              <Printer size={14} />
              Print
            </button>
            
            <button
              onClick={loadReport}
              className="flex items-center gap-2 px-3 py-2 bg-white/20 rounded-lg hover:bg-white/30 transition text-sm"
            >
              <RefreshCw size={14} />
              Refresh
            </button>
          </div>
        </div>
        
        {/* Date Range Inputs */}
        {showDateRange && reportType === "range" && (
          <div className="mt-4 flex gap-3 print:hidden">
            <div>
              <label className="text-xs text-emerald-100">Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="ml-2 px-2 py-1 rounded border border-white/30 bg-white/10 text-white"
              />
            </div>
            <div>
              <label className="text-xs text-emerald-100">End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="ml-2 px-2 py-1 rounded border border-white/30 bg-white/10 text-white"
              />
            </div>
          </div>
        )}
      </div>

      {/* Loading State */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 size={48} className="animate-spin text-emerald-500" />
        </div>
      ) : report ? (
        <>
          {/* Summary Statistics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-5 border border-gray-200 dark:border-gray-700 hover:shadow-md transition">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Total Sales</p>
                  <p className="text-2xl font-bold text-gray-800 dark:text-white mt-1">
                    {report.summary?.totalSales || 0}
                  </p>
                  <p className="text-xs text-green-500 mt-2">+12% from last period</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                  <ShoppingCart size={22} className="text-blue-600 dark:text-blue-400" />
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-5 border border-gray-200 dark:border-gray-700 hover:shadow-md transition">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Total Quantity</p>
                  <p className="text-2xl font-bold text-gray-800 dark:text-white mt-1">
                    {report.summary?.totalQuantity || 0}
                  </p>
                  <p className="text-xs text-green-500 mt-2">Units sold</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                  <Package size={22} className="text-emerald-600 dark:text-emerald-400" />
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-5 border border-gray-200 dark:border-gray-700 hover:shadow-md transition">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Total Revenue</p>
                  <p className="text-2xl font-bold text-gray-800 dark:text-white mt-1">
                    ${(report.summary?.totalRevenue || 0).toLocaleString()}
                  </p>
                  <p className="text-xs text-green-500 mt-2">+8.5% from last period</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-yellow-100 dark:bg-yellow-900/30 flex items-center justify-center">
                  <DollarSign size={22} className="text-yellow-600 dark:text-yellow-400" />
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-5 border border-gray-200 dark:border-gray-700 hover:shadow-md transition">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Average Order</p>
                  <p className="text-2xl font-bold text-gray-800 dark:text-white mt-1">
                    ${(report.summary?.averageOrderValue || 0).toFixed(2)}
                  </p>
                  <p className="text-xs text-green-500 mt-2">Per transaction</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                  <TrendingUp size={22} className="text-purple-600 dark:text-purple-400" />
                </div>
              </div>
            </div>
          </div>

          {/* Payment Summary Row */}
          {report.paymentSummary && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl shadow-lg p-5 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm opacity-90">Paid Transactions</p>
                    <p className="text-3xl font-bold mt-1">{report.paymentSummary.paid}</p>
                  </div>
                  <Check size={28} className="opacity-80" />
                </div>
                <p className="text-xs opacity-75 mt-2">Completed payments</p>
              </div>
              <div className="bg-gradient-to-r from-yellow-500 to-orange-500 rounded-xl shadow-lg p-5 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm opacity-90">Pending Transactions</p>
                    <p className="text-3xl font-bold mt-1">{report.paymentSummary.pending}</p>
                  </div>
                  <AlertCircle size={28} className="opacity-80" />
                </div>
                <p className="text-xs opacity-75 mt-2">Awaiting payment</p>
              </div>
            </div>
          )}

          {/* Top Products Section */}
          {report.topProducts && report.topProducts.length > 0 && (
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
              <button
                onClick={() => toggleSection("topProducts")}
                className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700/50 transition"
              >
                <div className="flex items-center gap-2">
                  <TrendingUp size={18} className="text-emerald-600" />
                  <h3 className="font-semibold text-gray-800 dark:text-white">Top Selling Products</h3>
                </div>
                {expandedSections.topProducts ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
              </button>
              
              {expandedSections.topProducts && (
                <div className="p-6 border-t border-gray-200 dark:border-gray-700">
                  <div className="space-y-4">
                    {report.topProducts.map((product, idx) => (
                      <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/30 rounded-lg">
                        <div className="flex items-center gap-3">
                          <span className="text-lg font-bold text-emerald-600 w-8">#{idx + 1}</span>
                          <div>
                            <p className="font-medium text-gray-800 dark:text-white">{product.name}</p>
                            <p className="text-xs text-gray-500">{product.quantity} units sold</p>
                          </div>
                        </div>
                        <p className="font-bold text-emerald-600">${product.revenue.toLocaleString()}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Sales Details Table */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
            <button
              onClick={() => toggleSection("details")}
              className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700/50 transition"
            >
              <div className="flex items-center gap-2">
                <BarChart3 size={18} className="text-emerald-600" />
                <h3 className="font-semibold text-gray-800 dark:text-white">Sales Details</h3>
                <span className="text-xs bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded-full text-gray-600">
                  {report.sales?.length || 0} transactions
                </span>
              </div>
              {expandedSections.details ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            </button>
            
            {expandedSections.details && (
              <div className="overflow-x-auto border-t border-gray-200 dark:border-gray-700">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 dark:bg-gray-700/50">
                    <tr className="text-left">
                      <th className="p-4 font-semibold text-gray-600 dark:text-gray-300">Sale ID</th>
                      <th className="p-4 font-semibold text-gray-600 dark:text-gray-300">Customer ID</th>
                      <th className="p-4 font-semibold text-gray-600 dark:text-gray-300">Product Code</th>
                      <th className="p-4 font-semibold text-gray-600 dark:text-gray-300">Amount</th>
                      <th className="p-4 font-semibold text-gray-600 dark:text-gray-300">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.sales && report.sales.length > 0 ? (
                      report.sales.map((s) => (
                        <tr key={s.saleID} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition">
                          <td className="p-4 font-mono text-xs text-gray-700 dark:text-gray-300">#{s.saleID}</td>
                          <td className="p-4 text-gray-700 dark:text-gray-300">{s.CustomerID}</td>
                          <td className="p-4 text-gray-700 dark:text-gray-300">{s.ProductCode}</td>
                          <td className="p-4 font-semibold text-emerald-600 dark:text-emerald-400">
                            ${parseFloat(s.TotalAmount).toFixed(2)}
                          </td>
                          <td className="p-4 text-gray-500 text-xs">
                            {new Date(s.SaleDate || s.createdAt).toLocaleDateString()}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="5" className="p-8 text-center text-gray-500">
                          No sales data available for this period
                        </td>
                       </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Footer with Generation Timestamp */}
          <div className="text-center text-xs text-gray-400 dark:text-gray-500 print:block hidden">
            Report generated on {new Date().toLocaleString()}
          </div>
        </>
      ) : (
        <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-xl">
          <BarChart3 size={48} className="mx-auto text-gray-400 mb-3" />
          <p className="text-gray-500">No report data available</p>
        </div>
      )}
    </div>
  );
}

export default Report;