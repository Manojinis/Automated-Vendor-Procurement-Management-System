import PurchaseRequest from '../models/PurchaseRequest.js';

export const getPurchaseRequests = async (req, res) => {
  try {
    const requests = await PurchaseRequest.find().sort({ createdAt: -1 });
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching purchase requests', error: err.message });
  }
};

export const getPurchaseRequestById = async (req, res) => {
  try {
    const request = await PurchaseRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: 'Purchase request not found' });
    res.json(request);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching purchase request', error: err.message });
  }
};

export const createPurchaseRequest = async (req, res) => {
  try {
    const count = await PurchaseRequest.countDocuments();
    const requestNumber = `PR-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;
    
    const requestData = {
      ...req.body,
      requestNumber
    };
    
    const request = new PurchaseRequest(requestData);
    const savedRequest = await request.save();
    res.status(201).json(savedRequest);
  } catch (err) {
    res.status(400).json({ message: 'Error creating purchase request', error: err.message });
  }
};

export const updatePurchaseRequest = async (req, res) => {
  try {
    const updatedRequest = await PurchaseRequest.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updatedRequest) return res.status(404).json({ message: 'Purchase request not found' });
    res.json(updatedRequest);
  } catch (err) {
    res.status(400).json({ message: 'Error updating purchase request', error: err.message });
  }
};

export const deletePurchaseRequest = async (req, res) => {
  try {
    const deletedRequest = await PurchaseRequest.findByIdAndDelete(req.params.id);
    if (!deletedRequest) return res.status(404).json({ message: 'Purchase request not found' });
    res.json({ message: 'Purchase request deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting purchase request', error: err.message });
  }
};
