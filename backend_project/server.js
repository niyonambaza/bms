const express = require("express");
const mysql = require("mysql2");
const session = require("express-session");
const bcrypt = require("bcrypt");
const bodyParser = require("body-parser");
const cors = require("cors");

const app = express();

// =========================
// MIDDLEWARE
// =========================
app.use(bodyParser.json());

// CORS FIX (IMPORTANT)
app.use(
  cors({
    origin: "http://localhost:3000",
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
);

// SESSION
app.use(
  session({
    secret: "bms_secret_key",
    resave: false,
    saveUninitialized: false,
  })
);

// =========================
// DATABASE
// =========================
const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "bms"
});

db.connect(err => {
    if (err) throw err;
    console.log("MySQL Connected successfully");
});

// =========================
// AUTH ROUTES
// =========================

// REGISTER
app.post("/register", async (req, res) => {
    const { username, password, role } = req.body;

    const hashed = await bcrypt.hash(password, 10);

    db.query(
        "INSERT INTO Users (Username, Password, Role, CreatedDate) VALUES (?, ?, ?, NOW())",
        [username, hashed, role],
        (err) => {
            if (err) return res.status(500).send(err);
            res.send("User registered");
        }
    );
});

// LOGIN
app.post("/login", (req, res) => {
    const { username, password } = req.body;

    db.query(
        "SELECT * FROM Users WHERE Username = ?",
        [username],
        async (err, results) => {
            if (err) return res.status(500).send(err);

            if (results.length === 0) {
                return res.status(404).send("User not found");
            }

            const user = results[0];

            const match = await bcrypt.compare(password, user.Password);

            if (!match) {
                return res.status(401).send("Invalid password");
            }

            req.session.user = user;

            res.send({
                message: "Login successful",
                role: user.Role
            });
        }
    );
});

// LOGOUT
app.post("/logout", (req, res) => {
    req.session.destroy();
    res.send("Logged out");
});




// CREATE CUSTOMER
app.post("/customers", (req, res) => {
  const { FirstName, LastName, Gender, Telephone, Address } = req.body;

  const sql =
    "INSERT INTO customer (FirstName, LastName, Gender, Telephone, Address, RegistrationDate) VALUES (?, ?, ?, ?, ?, NOW())";

  db.query(
    sql,
    [FirstName, LastName, Gender, Telephone, Address],
    (err) => {
      if (err) return res.status(500).send(err);
      res.send("Customer created successfully");
    }
  );
});

// GET ALL CUSTOMERS
app.get("/customers", (req, res) => {
  db.query("SELECT * FROM customer", (err, results) => {
    if (err) return res.status(500).send(err);
    res.json(results);
  });
});

// GET SINGLE CUSTOMER
app.get("/customers/:id", (req, res) => {
  const id = req.params.id;

  db.query(
    "SELECT * FROM customer WHERE CustomerID = ?",
    [id],
    (err, results) => {
      if (err) return res.status(500).send(err);
      if (results.length === 0)
        return res.status(404).send("Customer not found");

      res.json(results[0]);
    }
  );
});

// UPDATE CUSTOMER
app.put("/customers/:id", (req, res) => {
  const id = req.params.id;
  const { FirstName, LastName, Gender, Telephone, Address } = req.body;

  const sql =
    "UPDATE customer SET FirstName=?, LastName=?, Gender=?, Telephone=?, Address=? WHERE CustomerID=?";

  db.query(
    sql,
    [FirstName, LastName, Gender, Telephone, Address, id],
    (err) => {
      if (err) return res.status(500).send(err);
      res.send("Customer updated successfully");
    }
  );
});

// DELETE CUSTOMER
app.delete("/customers/:id", (req, res) => {
  const id = req.params.id;

  db.query(
    "DELETE FROM customer WHERE CustomerID = ?",
    [id],
    (err) => {
      if (err) return res.status(500).send(err);
      res.send("Customer deleted successfully");
    }
  );
});
// =========================
// PRODUCT ROUTES
// =========================

// =========================
// PRODUCT CRUD
// =========================

// CREATE PRODUCT
app.post("/products", (req, res) => {
  const { productCode, ProductName, Category, Price, Quantity, Supplier } =
    req.body;

  const sql =
    "INSERT INTO product (productCode, ProductName, Category, Price, Quantity, Supplier, AddedDate) VALUES (?, ?, ?, ?, ?, ?, NOW())";

  db.query(
    sql,
    [productCode, ProductName, Category, Price, Quantity, Supplier],
    (err) => {
      if (err) return res.status(500).send(err);
      res.send("Product created successfully");
    }
  );
});

// GET ALL PRODUCTS
app.get("/products", (req, res) => {
  db.query("SELECT * FROM product", (err, results) => {
    if (err) return res.status(500).send(err);
    res.json(results);
  });
});

// GET SINGLE PRODUCT
app.get("/products/:code", (req, res) => {
  const code = req.params.code;

  db.query(
    "SELECT * FROM product WHERE productCode = ?",
    [code],
    (err, results) => {
      if (err) return res.status(500).send(err);
      if (results.length === 0)
        return res.status(404).send("Product not found");

      res.json(results[0]);
    }
  );
});

// UPDATE PRODUCT
app.put("/products/:code", (req, res) => {
  const code = req.params.code;
  const { ProductName, Category, Price, Quantity, Supplier } = req.body;

  const sql =
    "UPDATE product SET ProductName=?, Category=?, Price=?, Quantity=?, Supplier=? WHERE productCode=?";

  db.query(
    sql,
    [ProductName, Category, Price, Quantity, Supplier, code],
    (err) => {
      if (err) return res.status(500).send(err);
      res.send("Product updated successfully");
    }
  );
});

// DELETE PRODUCT
app.delete("/products/:code", (req, res) => {
  const code = req.params.code;

  db.query(
    "DELETE FROM product WHERE productCode = ?",
    [code],
    (err) => {
      if (err) return res.status(500).send(err);
      res.send("Product deleted successfully");
    }
  );
});

// =========================
// SALES CRUD
// =========================

// CREATE SALE
app.post("/sales", (req, res) => {
  const {
    CustomerID,
    ProductCode,
    QuantitySold,
    UnitPrice,
    PaymentStatus,
  } = req.body;

  const TotalAmount = QuantitySold * UnitPrice;

  const sql =
    "INSERT INTO sale (CustomerID, ProductCode, QuantitySold, UnitPrice, TotalAmount, SaleDate, PaymentStatus) VALUES (?, ?, ?, ?, ?, NOW(), ?)";

  db.query(
    sql,
    [
      CustomerID,
      ProductCode,
      QuantitySold,
      UnitPrice,
      TotalAmount,
      PaymentStatus || "Pending",
    ],
    (err) => {
      if (err) return res.status(500).send(err);
      res.send("Sale created successfully");
    }
  );
});

// GET ALL SALES
app.get("/sales", (req, res) => {
  db.query("SELECT * FROM sale", (err, results) => {
    if (err) return res.status(500).send(err);
    res.json(results);
  });
});

// GET SINGLE SALE
app.get("/sales/:id", (req, res) => {
  const id = req.params.id;

  db.query(
    "SELECT * FROM sale WHERE saleID = ?",
    [id],
    (err, results) => {
      if (err) return res.status(500).send(err);
      if (results.length === 0)
        return res.status(404).send("Sale not found");

      res.json(results[0]);
    }
  );
});

// UPDATE SALE
app.put("/sales/:id", (req, res) => {
  const id = req.params.id;
  const {
    CustomerID,
    ProductCode,
    QuantitySold,
    UnitPrice,
    PaymentStatus,
  } = req.body;

  const TotalAmount = QuantitySold * UnitPrice;

  const sql =
    "UPDATE sale SET CustomerID=?, ProductCode=?, QuantitySold=?, UnitPrice=?, TotalAmount=?, PaymentStatus=? WHERE saleID=?";

  db.query(
    sql,
    [
      CustomerID,
      ProductCode,
      QuantitySold,
      UnitPrice,
      TotalAmount,
      PaymentStatus,
      id,
    ],
    (err) => {
      if (err) return res.status(500).send(err);
      res.send("Sale updated successfully");
    }
  );
});

// DELETE SALE
app.delete("/sales/:id", (req, res) => {
  const id = req.params.id;

  db.query("DELETE FROM sale WHERE saleID = ?", [id], (err) => {
    if (err) return res.status(500).send(err);
    res.send("Sale deleted successfully");
  });
});
app.get("/users", (req, res) => {
    db.query(
        "SELECT UserID, Username, Role, CreatedDate FROM Users",
        (err, results) => {
            if (err) return res.status(500).send(err);
            res.json(results);
        }
    );
});
// daily report

app.get("/report/daily", (req, res) => {
  const summarySQL = `
    SELECT 
      COUNT(*) AS totalSales,
      SUM(QuantitySold) AS totalQuantity,
      SUM(TotalAmount) AS totalRevenue
    FROM sale
    WHERE DATE(SaleDate) = CURDATE()
  `;

  const detailsSQL = `
    SELECT *
    FROM sale
    WHERE DATE(SaleDate) = CURDATE()
    ORDER BY SaleDate DESC
  `;

  const paymentSQL = `
    SELECT 
      PaymentStatus,
      COUNT(*) AS count,
      SUM(TotalAmount) AS total
    FROM sale
    WHERE DATE(SaleDate) = CURDATE()
    GROUP BY PaymentStatus
  `;

  db.query(summarySQL, (err, summaryResult) => {
    if (err) return res.status(500).send(err);

    db.query(detailsSQL, (err, detailsResult) => {
      if (err) return res.status(500).send(err);

      db.query(paymentSQL, (err, paymentResult) => {
        if (err) return res.status(500).send(err);

        res.json({
          date: new Date().toISOString().split("T")[0],

          summary: summaryResult[0],

          sales: detailsResult,

          paymentSummary: paymentResult,
        });
      });
    });
  });
});

// =========================
// START SERVER
// =========================
const PORT = 5000;

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});