import { useState, useEffect } from "react";
import {
  Home,
  Users,
  Package,
  ShoppingCart,
  BarChart3,
  LogOut,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  Bell,
  Search,
  Settings,
  UserCircle,
  Moon,
  Sun,
  TrendingUp,
  DollarSign,
  ShoppingBag,
  UserPlus,
} from "lucide-react";

// Import page components (assuming these exist)
import Customer from "./Customer";
import Product from "./Product";
import HomePage from "./Home";
import Sale from "./Sale";
import UsersPage from "./Users";
import Report from "./Report";
import Logout from "./Logout";

function Dashboard({ ShowPage }) {
  const [page, setPage] = useState("Home");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [notifications, setNotifications] = useState([
    { id: 1, message: "New order received!", read: false },
    { id: 2, message: "Low stock alert: Product X", read: false },
    { id: 3, message: "User John Doe registered", read: true },
  ]);
  const [showNotifications, setShowNotifications] = useState(false);

  // Apply dark mode class to html element
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  // Close sidebar on window resize (auto-close on mobile)
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setSidebarOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const menu = [
    { name: "Home", icon: Home, badge: null },
    { name: "Customer", icon: Users, badge: null },
    { name: "Product", icon: Package, badge: "3", badgeColor: "bg-red-500" },
    { name: "Sale", icon: ShoppingCart, badge: null },
    { name: "Users", icon: Users, badge: "5", badgeColor: "bg-green-500" },
    { name: "Report", icon: BarChart3, badge: null },
  ];

  // Stats cards data for dashboard overview
  const statsCards = [
    { title: "Total Sales", value: "$12,426", change: "+12.5%", icon: DollarSign, color: "bg-gradient-to-br from-blue-500 to-blue-600" },
    { title: "Revenue", value: "$38,245", change: "+8.2%", icon: TrendingUp, color: "bg-gradient-to-br from-green-500 to-green-600" },
    { title: "Orders", value: "356", change: "+23%", icon: ShoppingBag, color: "bg-gradient-to-br from-purple-500 to-purple-600" },
    { title: "New Users", value: "24", change: "+4%", icon: UserPlus, color: "bg-gradient-to-br from-orange-500 to-orange-600" },
  ];

  const handleNotificationClick = (id) => {
    setNotifications(prev =>
      prev.map(notif =>
        notif.id === id ? { ...notif, read: true } : notif
      )
    );
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  // Sidebar width class based on collapsed state
  const sidebarWidthClass = collapsed ? "w-20" : "w-64";

  return (
    <div className={`flex min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200`}>
      
      {/* MOBILE TOP BAR */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-50 bg-white dark:bg-gray-800 shadow-md">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition"
            >
              <Menu size={20} className="text-gray-600 dark:text-gray-300" />
            </button>
            <h1 className="text-lg font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              BM System
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition"
            >
              {darkMode ? <Sun size={18} className="text-yellow-500" /> : <Moon size={18} className="text-gray-600" />}
            </button>
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition relative"
              >
                <Bell size={18} className="text-gray-600 dark:text-gray-300" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* SIDEBAR - Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`fixed md:relative top-0 left-0 h-full bg-gradient-to-b from-blue-800 to-blue-900 dark:from-gray-800 dark:to-gray-900 text-white shadow-2xl transition-all duration-300 z-50
          ${sidebarWidthClass}
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
        `}
      >
        {/* Logo Section */}
        <div className={`flex items-center justify-between p-5 border-b border-blue-700/50 dark:border-gray-700 ${collapsed ? "flex-col gap-3" : ""}`}>
          {!collapsed && (
            <div>
              <h2 className="text-xl font-bold bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent">
                BM System
              </h2>
              <p className="text-xs text-blue-300 mt-1">Admin Dashboard</p>
            </div>
          )}
          {collapsed && (
            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 flex items-center justify-center font-bold text-lg">
              BM
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden md:flex p-1.5 rounded-lg hover:bg-blue-700/50 transition"
          >
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 py-6 px-3 space-y-1.5 overflow-y-auto">
          {menu.map((item) => {
            const Icon = item.icon;
            const isActive = page === item.name;
            return (
              <button
                key={item.name}
                onClick={() => {
                  setPage(item.name);
                  setSidebarOpen(false);
                }}
                className={`relative group w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200
                  ${isActive 
                    ? "bg-blue-600/50 dark:bg-gray-700 shadow-lg" 
                    : "hover:bg-blue-700/40 dark:hover:bg-gray-800/50"
                  }
                  ${collapsed ? "justify-center" : ""}
                `}
                title={collapsed ? item.name : ""}
              >
                <Icon size={20} className={`${isActive ? "text-white" : "text-blue-200"}`} />
                {!collapsed && (
                  <>
                    <span className={`flex-1 text-left text-sm font-medium ${isActive ? "text-white" : "text-blue-100"}`}>
                      {item.name}
                    </span>
                    {item.badge && (
                      <span className={`px-2 py-0.5 text-xs rounded-full ${item.badgeColor} text-white`}>
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
                {collapsed && item.badge && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 text-[10px] flex items-center justify-center rounded-full bg-red-500 text-white">
                    {item.badge}
                  </span>
                )}
                {/* Tooltip for collapsed mode */}
                {collapsed && (
                  <div className="absolute left-full ml-2 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition pointer-events-none whitespace-nowrap z-50">
                    {item.name}
                  </div>
                )}
              </button>
            );
          })}
        </nav>

        {/* Logout Section */}
        <div className="p-3 border-t border-blue-700/50 dark:border-gray-700 mt-auto">
          <div className={`flex items-center ${collapsed ? "justify-center" : "gap-3 px-3 py-3"} rounded-xl hover:bg-red-500/20 transition cursor-pointer group`}>
            <LogOut size={20} className="text-blue-200 group-hover:text-red-300" />
            {!collapsed && (
              <Logout ShowPage={ShowPage} />
            )}
            {collapsed && (
              <div className="absolute left-full ml-2 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition pointer-events-none">
                Logout
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 overflow-x-hidden">
        {/* Top Navigation Bar (Desktop) */}
        <div className="sticky top-0 z-30 bg-white/80 dark:bg-gray-800/80 backdrop-blur-md shadow-sm border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between px-6 py-3">
            {/* Page Title */}
            <div>
              <h1 className="text-xl font-semibold text-gray-800 dark:text-white">
                {page} Dashboard
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 hidden sm:block">
                Welcome back! Here's what's happening with your business today.
              </p>
            </div>

            {/* Right side actions */}
            <div className="flex items-center gap-3">
              {/* Search Bar */}
              <div className="hidden md:flex items-center bg-gray-100 dark:bg-gray-700 rounded-lg px-3 py-1.5">
                <Search size={16} className="text-gray-500 dark:text-gray-400" />
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-transparent border-none outline-none text-sm w-48 ml-2 dark:text-white placeholder-gray-400"
                />
              </div>

              {/* Dark Mode Toggle */}
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition"
              >
                {darkMode ? <Sun size={18} className="text-yellow-500" /> : <Moon size={18} className="text-gray-600 dark:text-gray-300" />}
              </button>

              {/* Notifications */}
              <div className="relative">
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition relative"
                >
                  <Bell size={18} className="text-gray-600 dark:text-gray-300" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 text-xs flex items-center justify-center bg-red-500 text-white rounded-full">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {/* Notifications Dropdown */}
                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 z-50">
                    <div className="p-3 border-b border-gray-200 dark:border-gray-700">
                      <h3 className="font-semibold text-gray-800 dark:text-white">Notifications</h3>
                    </div>
                    <div className="max-h-80 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <p className="p-4 text-center text-gray-500">No notifications</p>
                      ) : (
                        notifications.map(notif => (
                          <div
                            key={notif.id}
                            onClick={() => handleNotificationClick(notif.id)}
                            className={`p-3 border-b border-gray-100 dark:border-gray-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition ${!notif.read ? "bg-blue-50 dark:bg-gray-700/50" : ""}`}
                          >
                            <p className="text-sm text-gray-700 dark:text-gray-300">{notif.message}</p>
                            {!notif.read && (
                              <span className="text-xs text-blue-500">New</span>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* User Avatar */}
              <button className="flex items-center gap-2 p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition">
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 flex items-center justify-center text-white font-medium">
                  AD
                </div>
                {!collapsed && (
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300 hidden lg:inline">Admin User</span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Page Content */}
        <div className="p-4 md:p-6">
          {/* Show Stats Cards only on Home page */}
          {page === "Home" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-6">
              {statsCards.map((stat, idx) => {
                const Icon = stat.icon;
                return (
                  <div key={idx} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-5 border border-gray-100 dark:border-gray-700 hover:shadow-md transition">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{stat.title}</p>
                        <p className="text-2xl font-bold text-gray-800 dark:text-white mt-1">{stat.value}</p>
                        <p className={`text-xs mt-2 ${stat.change.startsWith('+') ? 'text-green-500' : 'text-red-500'}`}>
                          {stat.change} from last month
                        </p>
                      </div>
                      <div className={`w-12 h-12 rounded-xl ${stat.color} flex items-center justify-center shadow-lg`}>
                        <Icon size={22} className="text-white" />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Dynamic Page Rendering */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="p-4 md:p-6">
              {page === "Home" && <HomePage />}
              {page === "Customer" && <Customer />}
              {page === "Product" && <Product />}
              {page === "Sale" && <Sale />}
              {page === "Users" && <UsersPage />}
              {page === "Report" && <Report />}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;