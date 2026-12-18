import PurchaseOrder from '../models/PurchaseOrder.js';
import Quotation from '../models/Quotation.js';
import Delivery from '../models/Delivery.js';

export const getPurchaseOrders = async (req, res) => {
  try {
    const pos = await PurchaseOrder.find()
      .populate('supplierId', 'supplierName')
      .populate('purchaseRequestId', 'requestNumber')
      .sort({ createdAt: -1 });
    res.json(pos);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching purchase orders', error: err.message });
  }
};

export const getPurchaseOrderById = async (req, res) => {
  try {
    const po = await PurchaseOrder.findById(req.params.id)
      .populate('supplierId')
      .populate('purchaseRequestId');
    if (!po) return res.status(404).json({ message: 'Purchase order not found' });
    res.json(po);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching purchase order', error: err.message });
  }
};

export const createPurchaseOrder = async (req, res) => {
  try {
    const count = await PurchaseOrder.countDocuments();
    const poNumber = `PO-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;
    
    const { quotationId, supplierId, purchaseRequestId, expectedDeliveryDate, items, totalAmount, notes } = req.body;
    
    const po = new PurchaseOrder({
      poNumber,
      supplierId,
      purchaseRequestId,
      quotationId,
      items,
      totalAmount,
      expectedDeliveryDate,
      notes
    });
    
    const savedPO = await po.save();
    
    // Update Quotation status
    await Quotation.findByIdAndUpdate(quotationId, { status: 'Selected' });
    
    // Create initial delivery tracking record
    const delivery = new Delivery({
      purchaseOrderId: savedPO._id,
      supplierId: savedPO.supplierId,
      expectedDate: expectedDeliveryDate
    });
    await delivery.save();
    
    res.status(201).json(savedPO);
  } catch (err) {
    res.status(400).json({ message: 'Error creating purchase order', error: err.message });
  }
};

export const updatePurchaseOrder = async (req, res) => {
  try {
    const updatedPO = await PurchaseOrder.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updatedPO) return res.status(404).json({ message: 'Purchase order not found' });
    res.json(updatedPO);
  } catch (err) {
    res.status(400).json({ message: 'Error updating purchase order', error: err.message });
  }
};
