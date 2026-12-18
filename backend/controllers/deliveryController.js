import Delivery from '../models/Delivery.js';
import PurchaseOrder from '../models/PurchaseOrder.js';

export const getDeliveries = async (req, res) => {
  try {
    const deliveries = await Delivery.find()
      .populate({
        path: 'purchaseOrderId',
        select: 'poNumber totalAmount'
      })
      .populate('supplierId', 'supplierName')
      .sort({ expectedDate: 1 });
    res.json(deliveries);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching deliveries', error: err.message });
  }
};

export const updateDelivery = async (req, res) => {
  try {
    const { status, actualDate, notes } = req.body;
    
    const delivery = await Delivery.findById(req.params.id);
    if (!delivery) return res.status(404).json({ message: 'Delivery not found' });
    
    // Calculate delay if delivered
    let delayDays = delivery.delayDays;
    if (status === 'Delivered' && actualDate) {
      const expected = new Date(delivery.expectedDate);
      const actual = new Date(actualDate);
      const diffTime = actual - expected;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      delayDays = diffDays > 0 ? diffDays : 0;
    } else if (status === 'Delayed') {
      const expected = new Date(delivery.expectedDate);
      const today = new Date();
      const diffTime = today - expected;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      delayDays = diffDays > 0 ? diffDays : 0;
    }

    const updatedDelivery = await Delivery.findByIdAndUpdate(
      req.params.id, 
      { status, actualDate, notes, delayDays }, 
      { new: true }
    );
    
    // Also update PO status
    if (status === 'Delivered') {
      await PurchaseOrder.findByIdAndUpdate(delivery.purchaseOrderId, { orderStatus: 'Delivered' });
    } else if (status === 'In Transit') {
      await PurchaseOrder.findByIdAndUpdate(delivery.purchaseOrderId, { orderStatus: 'Shipped' });
    }

    res.json(updatedDelivery);
  } catch (err) {
    res.status(400).json({ message: 'Error updating delivery', error: err.message });
  }
};
