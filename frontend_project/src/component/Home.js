import React from "react";
import { TrendingUp, DollarSign, ShoppingBag, Users, ArrowRight } from "lucide-react";

function Home() {
  // Mock data for dashboard widgets
  const recentActivities = [
    { id: 1, action: "New sale recorded", amount: "$245.00", time: "5 minutes ago", type: "sale" },
    { id: 2, action: "Product added", product: "Laptop Pro", time: "1 hour ago", type: "product" },
    { id: 3, action: "New customer registered", customer: "John Doe", time: "3 hours ago", type: "customer" },
    { id: 4, action: "Low stock alert", product: "Wireless Mouse", time: "5 hours ago", type: "alert" },
  ];

  const quickStats = [
    { title: "Today's Sales", value: "$1,234", icon: DollarSign, color: "bg-green-500", change: "+12%" },
    { title: "Total Orders", value: "156", icon: ShoppingBag, color: "bg-blue-500", change: "+8%" },
    { title: "Active Users", value: "24", icon: Users, color: "bg-purple-500", change: "+5%" },
    { title: "Revenue", value: "$12,426", icon: TrendingUp, color: "bg-yellow-500", change: "+15%" },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-6 text-white">
        <h1 className="text-2xl md:text-3xl font-bold mb-2">
          Welcome back, Admin! 
        </h1>
        <p className="text-blue-100">
          Here's what's happening with your business today.
        </p>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {quickStats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div
              key={idx}
              className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-800 dark:text-white mt-1">
                    {stat.value}
                  </p>
                  <p className="text-xs text-green-500 mt-2">{stat.change} from yesterday</p>
                </div>
                <div className={`w-12 h-12 rounded-xl ${stat.color} flex items-center justify-center shadow-lg`}>
                  <Icon size={22} className="text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Recent Activities */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="p-5 border-b border-gray-200 dark:border-gray-700">
            <h3 className="font-semibold text-gray-800 dark:text-white">Recent Activities</h3>
          </div>
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {recentActivities.map((activity) => (
              <div key={activity.id} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-800 dark:text-white">
                      {activity.action}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {activity.product || activity.customer || activity.time}
                    </p>
                  </div>
                  {activity.amount && (
                    <span className="text-sm font-semibold text-green-600">
                      {activity.amount}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
          <div className="p-4 border-t border-gray-200 dark:border-gray-700">
            <button className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1">
              View all activities <ArrowRight size={14} />
            </button>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="p-5 border-b border-gray-200 dark:border-gray-700">
            <h3 className="font-semibold text-gray-800 dark:text-white">Quick Actions</h3>
          </div>
          <div className="p-5 space-y-3">
            <button className="w-full text-left px-4 py-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 transition">
              <p className="font-medium text-blue-700 dark:text-blue-400">➕ New Sale</p>
              <p className="text-xs text-gray-500 mt-1">Record a new sales transaction</p>
            </button>
            <button className="w-full text-left px-4 py-3 bg-green-50 dark:bg-green-900/20 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/30 transition">
              <p className="font-medium text-green-700 dark:text-green-400">👤 Add Customer</p>
              <p className="text-xs text-gray-500 mt-1">Register a new customer</p>
            </button>
            <button className="w-full text-left px-4 py-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg hover:bg-purple-100 dark:hover:bg-purple-900/30 transition">
              <p className="font-medium text-purple-700 dark:text-purple-400">📦 Add Product</p>
              <p className="text-xs text-gray-500 mt-1">Add new product to inventory</p>
            </button>
            <button className="w-full text-left px-4 py-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg hover:bg-yellow-100 dark:hover:bg-yellow-900/30 transition">
              <p className="font-medium text-yellow-700 dark:text-yellow-400">📊 View Report</p>
              <p className="text-xs text-gray-500 mt-1">Generate sales reports</p>
            </button>
          </div>
        </div>
      </div>

      {/* System Status */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-5">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h3 className="font-semibold text-gray-800 dark:text-white">System Status</h3>
            <p className="text-sm text-gray-500 mt-1">All systems operational</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-gray-600 dark:text-gray-300">Database Connected</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-gray-600 dark:text-gray-300">API Active</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;