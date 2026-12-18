import express from 'express';
import { getPurchaseRequests, getPurchaseRequestById, createPurchaseRequest, updatePurchaseRequest, deletePurchaseRequest } from '../controllers/purchaseRequestController.js';

const router = express.Router();

router.get('/', getPurchaseRequests);
router.get('/:id', getPurchaseRequestById);
router.post('/', createPurchaseRequest);
router.put('/:id', updatePurchaseRequest);
router.delete('/:id', deletePurchaseRequest);

export default router;
