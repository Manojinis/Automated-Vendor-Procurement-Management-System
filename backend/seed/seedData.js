import { db } from '../database.js';
import dotenv from 'dotenv';
import Supplier from '../models/Supplier.js';
import Material from '../models/Material.js';
import SupplierPerformance from '../models/SupplierPerformance.js';
import PurchaseRequest from '../models/PurchaseRequest.js';
import Quotation from '../models/Quotation.js';
import PurchaseOrder from '../models/PurchaseOrder.js';
import Delivery from '../models/Delivery.js';
import User from '../models/User.js';
import { calculateScores } from '../services/scoringEngine.js';

dotenv.config();


const seedData = async () => {
  try {
    db.exec('BEGIN IMMEDIATE');
    if (await User.countDocuments() || await Supplier.countDocuments() || await Material.countDocuments()) {
      throw new Error('Database already contains data. Seed a new SQLite file to load the sample.');
    }

    // 0. Seed Admin User
    await User.create({
      name: 'Admin User',
      email: 'admin@procuresmart.com',
      phone: '9876543210',
      password: 'admin123',
      role: 'admin',
      title: 'Head of Procurement'
    });
    console.log('Admin user seeded: admin@procuresmart.com / 9876543210 (Password: admin123)');

    // 1. Seed Materials
    const materialsData = [
      { materialName: '8mm Toughened Glass', category: 'Glass', unit: 'sq.ft', currentAveragePrice: 120 },
      { materialName: '10mm Toughened Glass', category: 'Glass', unit: 'sq.ft', currentAveragePrice: 150 },
      { materialName: 'Digital Printing Sheet', category: 'Materials', unit: 'sheet', currentAveragePrice: 400 },
      { materialName: 'LED Strip 5m', category: 'Electrical', unit: 'roll', currentAveragePrice: 350 },
      { materialName: 'Aluminium Metal Frame', category: 'Hardware', unit: 'rft', currentAveragePrice: 85 },
      { materialName: 'Premium Wardrobe Board', category: 'Wood', unit: 'sq.ft', currentAveragePrice: 220 },
      { materialName: 'Designer Wallpaper Roll', category: 'Decor', unit: 'roll', currentAveragePrice: 1200 },
      { materialName: 'Curtain Fabric Premium', category: 'Decor', unit: 'meter', currentAveragePrice: 500 },
      { materialName: 'Blind Mechanism Set', category: 'Hardware', unit: 'set', currentAveragePrice: 800 },
      { materialName: 'Window Mesh Roll', category: 'Materials', unit: 'roll', currentAveragePrice: 1500 }
    ];
    const materials = await Material.insertMany(materialsData);

    // 2. Seed Suppliers
    const suppliersData = [
      {
        supplierName: 'Sri Sai Glass', contactPerson: 'Ramesh Kumar', phone: '9876543210', email: 'ramesh@srisaiglass.com',
        location: 'Mumbai, India', categories: ['Glass', 'Hardware'], paymentTerms: 'Net 30', rating: 9.2, reliabilityScore: 95
      },
      {
        supplierName: 'Divine Digital Glass', contactPerson: 'Suresh Menon', phone: '9876543211', email: 'suresh@divineglass.com',
        location: 'Pune, India', categories: ['Glass', 'Materials'], paymentTerms: '15 Days', rating: 8.5, reliabilityScore: 82
      },
      {
        supplierName: 'Pooja Doors & Interiors', contactPerson: 'Amit Shah', phone: '9876543212', email: 'amit@poojadoors.com',
        location: 'Ahmedabad, India', categories: ['Wood', 'Hardware'], paymentTerms: 'Advance', rating: 7.8, reliabilityScore: 75
      },
      {
        supplierName: 'Luxury Wardrobes Co.', contactPerson: 'Neha Gupta', phone: '9876543213', email: 'neha@luxurywardrobes.com',
        location: 'Delhi, India', categories: ['Wood', 'Decor'], paymentTerms: 'Net 30', rating: 9.5, reliabilityScore: 98
      },
      {
        supplierName: 'Premium Blinds & Curtains', contactPerson: 'Karan Singh', phone: '9876543214', email: 'karan@premiumblinds.com',
        location: 'Bangalore, India', categories: ['Decor', 'Hardware'], paymentTerms: '100% Advance', rating: 8.0, reliabilityScore: 80
      }
    ];
    const createdSuppliers = await Supplier.insertMany(suppliersData);

    // 3. Seed Performance Data
    for (const supplier of createdSuppliers) {
      await SupplierPerformance.create({
        supplierId: supplier._id,
        qualityScore: supplier.rating * 10,
        deliveryScore: supplier.reliabilityScore - 5,
        priceScore: 85,
        reliabilityScore: supplier.reliabilityScore,
        totalOrders: Math.floor(Math.random() * 50) + 10,
        completedOrders: Math.floor(Math.random() * 40) + 10,
        delayedOrders: Math.floor(Math.random() * 5),
        averageDeliveryDays: Math.floor(Math.random() * 10) + 2
      });
    }

    // 4. Seed 10 Purchase Requests
    const statuses = ['Pending', 'Quotation Requested', 'Approved', 'Completed'];
    const priorities = ['Low', 'Medium', 'High', 'Urgent'];
    const prList = [];

    for (let i = 1; i <= 10; i++) {
      const mat = materials[i % materials.length];
      const pr = await PurchaseRequest.create({
        requestNumber: `PR-2026-${String(i).padStart(4, '0')}`,
        requestedBy: `Manager ${i}`,
        department: i % 2 === 0 ? 'Operations' : 'Sales',
        material: mat.materialName,
        quantity: Math.floor(Math.random() * 100) + 10,
        unit: mat.unit,
        requiredDate: new Date(Date.now() + Math.random() * 1000000000),
        priority: priorities[i % 4],
        status: statuses[i % 4],
        notes: 'Urgent requirement for upcoming project.'
      });
      prList.push(pr);
    }

    // 5. Seed Quotations for the PRs
    const quotations = [];
    for (let i = 0; i < prList.length; i++) {
      const pr = prList[i];
      // Create 2-3 quotes for each PR
      const numQuotes = Math.floor(Math.random() * 2) + 2;
      for (let j = 0; j < numQuotes; j++) {
        const supp = createdSuppliers[(i + j) % createdSuppliers.length];
        const unitP = materials.find(m => m.materialName === pr.material).currentAveragePrice * (0.9 + Math.random() * 0.3);
        const q = await Quotation.create({
          quotationNumber: `QT-${String(i).padStart(2,'0')}-${String(j).padStart(2,'0')}`,
          purchaseRequestId: pr._id,
          supplierId: supp._id,
          material: pr.material,
          quantity: pr.quantity,
          unitPrice: Math.round(unitP),
          totalPrice: Math.round(unitP * pr.quantity),
          deliveryDays: Math.floor(Math.random() * 10) + 2,
          paymentTerms: supp.paymentTerms,
          status: 'Pending'
        });
        quotations.push(q);
      }
    }

    // 6. Seed Purchase Orders (create PO for the 'Approved' and 'Completed' PRs)
    let poCounter = 1;
    for (const pr of prList.filter(p => p.status === 'Approved' || p.status === 'Completed')) {
      // Find a quote for this PR
      const quote = quotations.find(q => q.purchaseRequestId.toString() === pr._id.toString());
      if (quote) {
        const po = await PurchaseOrder.create({
          poNumber: `PO-2026-${String(poCounter++).padStart(4, '0')}`,
          purchaseRequestId: pr._id,
          supplierId: quote.supplierId,
          quotationId: quote._id,
          orderDate: new Date(Date.now() - Math.random() * 1000000000),
          expectedDeliveryDate: new Date(Date.now() + Math.random() * 500000000),
          totalAmount: quote.totalPrice,
          orderStatus: pr.status === 'Completed' ? 'Delivered' : 'Processing'
        });

        // 7. Seed Deliveries
        await Delivery.create({
          deliveryNumber: `DLV-${String(poCounter).padStart(4, '0')}`,
          purchaseOrderId: po._id,
          supplierId: po.supplierId,
          expectedDate: po.expectedDeliveryDate,
          actualDate: po.orderStatus === 'Delivered' ? new Date(new Date(po.expectedDeliveryDate).getTime() - 86400000) : null,
          status: po.orderStatus === 'Delivered' ? 'Delivered' : (Math.random() > 0.5 ? 'In Transit' : 'Delayed'),
          receivedQuantity: po.orderStatus === 'Delivered' ? quote.quantity : 0,
          qualityCheck: po.orderStatus === 'Delivered' ? 'Passed' : 'Pending'
        });
      }
    }

    console.log('Seed Data Expanded and Inserted Successfully!');
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    console.error('Error Seeding Data:', error);
    process.exit(1);
  }
};

seedData();
