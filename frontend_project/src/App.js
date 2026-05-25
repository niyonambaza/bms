import { useState } from "react";
import { LogIn, UserPlus,  } from "lucide-react";

import Login from "./component/Login";
import Create_account from "./component/Create_account";
import Dashboard from "./component/Dashboard";

function App() {
  const [page, showpage] = useState("Login");

  return (
    <div className="min-h-screen bg-gray-100">

      {/* NAVBAR */}
      <div className="bg-blue-600 text-white px-4 py-3 flex flex-col md:flex-row md:justify-between md:items-center shadow-md">

        <h1 className="text-xl font-bold">
          Business Management Systemm
        </h1>

        {page !== "Dashboard" && (
          <div className="flex flex-col md:flex-row gap-3 mt-2 md:mt-0">

            <button
              onClick={() => showpage("Login")}
              className="flex items-center gap-2 bg-white text-blue-600 px-4 py-2 rounded hover:bg-gray-200 transition"
            >
              <LogIn size={18} />
              Login
            </button>

            <button
              onClick={() => showpage("Create_account")}
              className="flex items-center gap-2 bg-green-500 px-4 py-2 rounded hover:bg-green-600 transition"
            >
              <UserPlus size={18} />
              Create Account
            </button>

          </div>
        )}

      </div>

      {/* PAGE */}
      <div className="p-4 md:p-8">
        {page === "Login" && <Login showpage={showpage} />}
        {page === "Create_account" && <Create_account showpage={showpage} />}
        {page === "Dashboard" && <Dashboard showpage={showpage} />}
      </div>

    </div>
  );
}

export default App;