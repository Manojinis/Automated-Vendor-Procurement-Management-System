import express from 'express';
import { getDashboardStats, getSpendAnalytics, getInsights, getAiSupplierRecommendation } from '../controllers/analyticsController.js';

const router = express.Router();

router.get('/dashboard', getDashboardStats);
router.get('/spend', getSpendAnalytics);
router.get('/insights', getInsights);
router.get('/recommendation', getAiSupplierRecommendation);

export default router;
