import Quotation from '../models/Quotation.js';
import SupplierPerformance from '../models/SupplierPerformance.js';
import { calculateScores } from '../services/scoringEngine.js';

export const getQuotations = async (req, res) => {
  try {
    const filter = {};
    if (req.query.purchaseRequestId) {
      filter.purchaseRequestId = req.query.purchaseRequestId;
    }
    const quotations = await Quotation.find(filter)
      .populate('supplierId', 'supplierName rating reliabilityScore')
      .sort({ createdAt: -1 });
    res.json(quotations);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching quotations', error: err.message });
  }
};

export const createQuotation = async (req, res) => {
  try {
    const count = await Quotation.countDocuments();
    const quotationNumber = `QT-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;
    
    // Automatically calculate total price
    const totalPrice = req.body.quantity * req.body.unitPrice;
    
    const quotation = new Quotation({
      ...req.body,
      quotationNumber,
      totalPrice
    });
    
    const savedQuotation = await quotation.save();
    res.status(201).json(savedQuotation);
  } catch (err) {
    res.status(400).json({ message: 'Error creating quotation', error: err.message });
  }
};

export const updateQuotation = async (req, res) => {
  try {
    const updatedQuotation = await Quotation.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updatedQuotation) return res.status(404).json({ message: 'Quotation not found' });
    res.json(updatedQuotation);
  } catch (err) {
    res.status(400).json({ message: 'Error updating quotation', error: err.message });
  }
};

export const deleteQuotation = async (req, res) => {
  try {
    const deletedQuotation = await Quotation.findByIdAndDelete(req.params.id);
    if (!deletedQuotation) return res.status(404).json({ message: 'Quotation not found' });
    res.json({ message: 'Quotation deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting quotation', error: err.message });
  }
};

export const compareQuotations = async (req, res) => {
  try {
    const { requestId } = req.params;
    
    // Fetch all quotations for this PR
    const quotations = await Quotation.find({ purchaseRequestId: requestId })
      .populate('supplierId', 'supplierName rating reliabilityScore location');
      
    if (!quotations || quotations.length === 0) {
      return res.json({ quotations: [], recommendedQuotationId: null });
    }

    // Fetch performance data for relevant suppliers
    const supplierIds = quotations.map(q => q.supplierId._id);
    const suppliersPerformance = await SupplierPerformance.find({ supplierId: { $in: supplierIds } });
    
    // Use scoring engine
    const scoredQuotations = calculateScores(quotations, suppliersPerformance);
    
    res.json({
      quotations: scoredQuotations,
      recommendedQuotationId: scoredQuotations.length > 0 ? scoredQuotations[0]._id : null
    });

  } catch (err) {
    res.status(500).json({ message: 'Error comparing quotations', error: err.message });
  }
};
