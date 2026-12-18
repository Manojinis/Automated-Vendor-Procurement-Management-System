import express from 'express';
import { getDeliveries, updateDelivery } from '../controllers/deliveryController.js';

const router = express.Router();

router.get('/', getDeliveries);
router.put('/:id', updateDelivery);

export default router;
