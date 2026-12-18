CREATE TABLE IF NOT EXISTS Delivery (
  _id TEXT PRIMARY KEY,
  purchaseOrderId TEXT NOT NULL REFERENCES PurchaseOrder(_id),
  supplierId TEXT NOT NULL REFERENCES Supplier(_id),
  expectedDate TEXT NOT NULL,
  actualDate TEXT,
  status TEXT DEFAULT 'Pending' CHECK(status IN ('Pending', 'In Transit', 'Delivered', 'Delayed')),
  delayDays REAL DEFAULT 0,
  notes TEXT,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS Material (
  _id TEXT PRIMARY KEY,
  materialName TEXT NOT NULL,
  category TEXT NOT NULL,
  unit TEXT NOT NULL,
  description TEXT,
  currentAveragePrice REAL DEFAULT 0,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS PurchaseOrder (
  _id TEXT PRIMARY KEY,
  poNumber TEXT NOT NULL UNIQUE,
  supplierId TEXT NOT NULL REFERENCES Supplier(_id),
  purchaseRequestId TEXT NOT NULL REFERENCES PurchaseRequest(_id),
  quotationId TEXT NOT NULL REFERENCES Quotation(_id),
  items JSON DEFAULT '[]',
  totalAmount REAL NOT NULL,
  orderDate TEXT DEFAULT CURRENT_TIMESTAMP,
  expectedDeliveryDate TEXT NOT NULL,
  paymentStatus TEXT DEFAULT 'Unpaid' CHECK(paymentStatus IN ('Unpaid', 'Partial', 'Paid')),
  orderStatus TEXT DEFAULT 'Draft' CHECK(orderStatus IN ('Draft', 'Sent', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled')),
  notes TEXT,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS PurchaseRequest (
  _id TEXT PRIMARY KEY,
  requestNumber TEXT NOT NULL UNIQUE,
  requestedBy TEXT NOT NULL,
  material TEXT NOT NULL,
  quantity REAL NOT NULL,
  unit TEXT NOT NULL,
  requiredDate TEXT NOT NULL,
  estimatedBudget REAL,
  priority TEXT DEFAULT 'Medium' CHECK(priority IN ('Low', 'Medium', 'High', 'Urgent')),
  description TEXT,
  status TEXT DEFAULT 'Pending' CHECK(status IN ('Draft', 'Pending', 'Quotation Requested', 'Under Review', 'Approved', 'Rejected', 'Completed')),
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS Quotation (
  _id TEXT PRIMARY KEY,
  quotationNumber TEXT NOT NULL UNIQUE,
  supplierId TEXT NOT NULL REFERENCES Supplier(_id),
  purchaseRequestId TEXT NOT NULL REFERENCES PurchaseRequest(_id),
  material TEXT NOT NULL,
  quantity REAL NOT NULL,
  unitPrice REAL NOT NULL,
  totalPrice REAL NOT NULL,
  deliveryDays REAL NOT NULL,
  qualityRating REAL DEFAULT 8 CHECK(qualityRating>=0) CHECK(qualityRating<=10),
  paymentTerms TEXT,
  validityDate TEXT,
  notes TEXT,
  quotationDocument TEXT,
  status TEXT DEFAULT 'Pending' CHECK(status IN ('Pending', 'Selected', 'Rejected')),
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS Supplier (
  _id TEXT PRIMARY KEY,
  supplierName TEXT NOT NULL,
  contactPerson TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  location TEXT NOT NULL,
  categories JSON DEFAULT '[]',
  materials JSON DEFAULT '[]',
  paymentTerms TEXT,
  rating REAL DEFAULT 0 CHECK(rating>=0) CHECK(rating<=10),
  reliabilityScore REAL DEFAULT 0 CHECK(reliabilityScore>=0) CHECK(reliabilityScore<=100),
  totalOrders REAL DEFAULT 0,
  onTimeDeliveries REAL DEFAULT 0,
  status TEXT DEFAULT 'Active' CHECK(status IN ('Active', 'Inactive', 'Pending')),
  source TEXT DEFAULT 'manual' CHECK(source IN ('manual', 'smart_discovery')),
  verificationStatus TEXT DEFAULT 'verified' CHECK(verificationStatus IN ('verified', 'unverified')),
  placeId TEXT,
  latitude REAL,
  longitude REAL,
  googleRating REAL,
  distanceKm REAL,
  notes TEXT,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS SupplierPerformance (
  _id TEXT PRIMARY KEY,
  supplierId TEXT NOT NULL UNIQUE REFERENCES Supplier(_id),
  qualityScore REAL DEFAULT 0 CHECK(qualityScore>=0) CHECK(qualityScore<=100),
  deliveryScore REAL DEFAULT 0 CHECK(deliveryScore>=0) CHECK(deliveryScore<=100),
  priceScore REAL DEFAULT 0 CHECK(priceScore>=0) CHECK(priceScore<=100),
  reliabilityScore REAL DEFAULT 0 CHECK(reliabilityScore>=0) CHECK(reliabilityScore<=100),
  totalOrders REAL DEFAULT 0,
  completedOrders REAL DEFAULT 0,
  delayedOrders REAL DEFAULT 0,
  averageDeliveryDays REAL DEFAULT 0,
  averagePrice REAL DEFAULT 0,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS User (
  _id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  role TEXT DEFAULT 'admin' CHECK(role IN ('admin', 'owner', 'staff', 'manager')),
  title TEXT DEFAULT 'Head of Procurement',
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);

CREATE TRIGGER IF NOT EXISTS supplier_performance_cleanup
BEFORE DELETE ON Supplier BEGIN
  DELETE FROM SupplierPerformance WHERE supplierId = OLD._id;
END;
