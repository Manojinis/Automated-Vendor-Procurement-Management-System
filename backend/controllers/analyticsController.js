import PurchaseOrder from '../models/PurchaseOrder.js';
import Supplier from '../models/Supplier.js';
import Delivery from '../models/Delivery.js';
import PurchaseRequest from '../models/PurchaseRequest.js';

export const getDashboardStats = async (req, res) => {
  try {
    const totalSuppliers = await Supplier.countDocuments();
    const activeSuppliers = await Supplier.countDocuments({ status: 'Active' });
    const pendingPRs = await PurchaseRequest.countDocuments({ status: 'Pending' });
    const activePOs = await PurchaseOrder.countDocuments({ orderStatus: { $in: ['Sent', 'Confirmed', 'Processing', 'Shipped'] } });
    
    // Calculate total spend
    const allPOs = await PurchaseOrder.find({ orderStatus: { $ne: 'Cancelled' } });
    const totalSpend = allPOs.reduce((acc, po) => acc + po.totalAmount, 0);

    const pendingDeliveries = await Delivery.countDocuments({ status: { $in: ['Pending', 'In Transit'] } });

    res.json({
      totalSuppliers,
      activeSuppliers,
      pendingPRs,
      activePOs,
      totalSpend,
      pendingDeliveries
    });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching analytics', error: err.message });
  }
};

export const getSpendAnalytics = async (req, res) => {
  try {
    const pos = await PurchaseOrder.find({ orderStatus: { $ne: 'Cancelled' } })
      .populate('supplierId', 'supplierName categories');
      
    // Group by supplier
    const spendBySupplier = {};
    pos.forEach(po => {
      if (po.supplierId) {
        const name = po.supplierId.supplierName;
        if (!spendBySupplier[name]) spendBySupplier[name] = 0;
        spendBySupplier[name] += po.totalAmount;
      }
    });

    // Format for Recharts
    const supplierChartData = Object.keys(spendBySupplier).map(key => ({
      name: key,
      value: spendBySupplier[key]
    })).sort((a, b) => b.value - a.value).slice(0, 5); // Top 5

    res.json({
      spendBySupplier: supplierChartData
    });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching spend analytics', error: err.message });
  }
};

import SupplierPerformance from '../models/SupplierPerformance.js';

export const getInsights = async (req, res) => {
  try {
    const insights = [];

    // 1. Find Best Supplier
    const topSupplier = await SupplierPerformance.findOne()
      .populate('supplierId', 'supplierName')
      .sort({ reliabilityScore: -1 });

    if (topSupplier && topSupplier.supplierId) {
      insights.push({
        id: 'top-supplier',
        type: 'positive',
        message: `**${topSupplier.supplierId.supplierName}** has the highest reliability score (${topSupplier.reliabilityScore}%). Consider routing urgent PRs here.`
      });
    }

    // 2. Find Delayed Deliveries
    const delayedDeliveriesCount = await Delivery.countDocuments({ status: 'Delayed' });
    if (delayedDeliveriesCount > 0) {
      insights.push({
        id: 'delayed-deliveries',
        type: 'warning',
        message: `**${delayedDeliveriesCount} deliveries** are currently marked as delayed based on transit tracking.`
      });
    } else {
      insights.push({
        id: 'no-delays',
        type: 'positive',
        message: 'All current active deliveries are on schedule. No delays detected.'
      });
    }

    // 3. Price Analytics (Just a mock insight for spend velocity based on PR count)
    const pendingPRsCount = await PurchaseRequest.countDocuments({ status: 'Pending' });
    if (pendingPRsCount > 5) {
      insights.push({
        id: 'high-pr-volume',
        type: 'info',
        message: `High procurement volume detected: **${pendingPRsCount} PRs** are awaiting quotation. Bulk negotiation recommended.`
      });
    }

    res.json(insights);
  } catch (err) {
    res.status(500).json({ message: 'Error generating insights', error: err.message });
  }
};

import Quotation from '../models/Quotation.js';
import { calculateScores } from '../services/scoringEngine.js';

export const getAiSupplierRecommendation = async (req, res) => {
  try {
    const { requestId, preference } = req.query;
    
    let targetPrId = requestId;
    if (!targetPrId || targetPrId === 'latest') {
      const latestPr = await PurchaseRequest.findOne().sort({ createdAt: -1 });
      if (latestPr) targetPrId = latestPr._id;
    }

    let purchaseRequest = null;
    let quotations = [];

    if (targetPrId) {
      purchaseRequest = await PurchaseRequest.findById(targetPrId);
      quotations = await Quotation.find({ purchaseRequestId: targetPrId })
        .populate('supplierId', 'supplierName rating reliabilityScore location categories paymentTerms');
    }

    if (!quotations || quotations.length === 0) {
      quotations = await Quotation.find()
        .populate('supplierId', 'supplierName rating reliabilityScore location categories paymentTerms')
        .limit(10);
    }

    if (!quotations || quotations.length === 0) {
      return res.status(404).json({ message: 'No quotation data available for AI analysis.' });
    }

    const supplierIds = quotations.map(q => q.supplierId?._id).filter(Boolean);
    const supplierPerformances = await SupplierPerformance.find({ supplierId: { $in: supplierIds } });

    let scored = calculateScores(quotations, supplierPerformances);

    if (preference === 'price') {
      scored = [...scored].sort((a, b) => a.unitPrice - b.unitPrice);
    } else if (preference === 'delivery') {
      scored = [...scored].sort((a, b) => a.deliveryDays - b.deliveryDays);
    } else if (preference === 'quality') {
      scored = [...scored].sort((a, b) => (b.supplierId?.rating || 0) - (a.supplierId?.rating || 0));
    }

    const recommended = scored[0];
    const alternative = scored.length > 1 ? scored[1] : null;

    const bestPriceOption = [...scored].sort((a, b) => a.unitPrice - b.unitPrice)[0];
    const fastestDeliveryOption = [...scored].sort((a, b) => a.deliveryDays - b.deliveryDays)[0];

    const recName = recommended.supplierId?.supplierName || 'Recommended Supplier';
    const recRating = recommended.supplierId?.rating || 9.0;
    const recReliability = recommended.supplierId?.reliabilityScore || 95;
    
    let aiExplanation = `${recName} is recommended because it provides the best overall balance of price (₹${recommended.unitPrice.toLocaleString()}/unit), quality (${recRating}/10), fast delivery (${recommended.deliveryDays} days), and reliability (${recReliability}%).`;

    if (bestPriceOption && bestPriceOption._id.toString() === recommended._id.toString()) {
      aiExplanation += ` It also provides the lowest cost offer among all evaluated quotations.`;
    }

    let alternativeAnalysis = null;
    if (alternative) {
      const altName = alternative.supplierId?.supplierName || 'Alternative Supplier';
      if (alternative.unitPrice < recommended.unitPrice) {
        const diff = Math.round(((recommended.unitPrice - alternative.unitPrice) / recommended.unitPrice) * 100);
        alternativeAnalysis = `${altName} is a viable low-cost alternative (${diff}% cheaper), but requires ${alternative.deliveryDays} days lead time.`;
      } else if (alternative.deliveryDays < recommended.deliveryDays) {
        alternativeAnalysis = `${altName} offers faster delivery (${alternative.deliveryDays} days vs ${recommended.deliveryDays} days), but has a slightly higher unit price (₹${alternative.unitPrice.toLocaleString()}).`;
      } else {
        alternativeAnalysis = `${altName} is recommended as a runner-up option with an overall score of ${alternative.scores?.total || 82}/100.`;
      }
    }

    res.json({
      purchaseRequest: purchaseRequest ? {
        id: purchaseRequest._id,
        requestNumber: purchaseRequest.requestNumber,
        material: purchaseRequest.material,
        quantity: purchaseRequest.quantity,
        unit: purchaseRequest.unit,
        priority: purchaseRequest.priority
      } : null,
      recommendation: {
        recommendedSupplier: recommended,
        overallScore: recommended.scores?.total || 94,
        aiExplanation,
        whyRecommended: [
          `Overall Score: ${recommended.scores?.total || 94}/100 based on weighted multi-factor scoring`,
          `Competitive Pricing: ₹${recommended.unitPrice.toLocaleString()} / ${purchaseRequest?.unit || 'unit'}`,
          `Fast Lead Time: Expected delivery in ${recommended.deliveryDays} days`,
          `High Reliability: ${recReliability}% historical performance score`,
          `Favorable Payment Terms: ${recommended.paymentTerms || 'Net 30'}`
        ],
        bestPrice: {
          supplierName: bestPriceOption?.supplierId?.supplierName,
          price: bestPriceOption?.unitPrice,
          totalPrice: bestPriceOption?.totalPrice,
          isWinner: bestPriceOption?._id.toString() === recommended._id.toString()
        },
        fastestDelivery: {
          supplierName: fastestDeliveryOption?.supplierId?.supplierName,
          deliveryDays: fastestDeliveryOption?.deliveryDays,
          isWinner: fastestDeliveryOption?._id.toString() === recommended._id.toString()
        },
        alternative: alternative ? {
          supplier: alternative,
          score: alternative.scores?.total || 82,
          analysis: alternativeAnalysis
        } : null,
        comparisonList: scored.map(item => ({
          quotationId: item._id,
          supplierName: item.supplierId?.supplierName,
          unitPrice: item.unitPrice,
          totalPrice: item.totalPrice,
          deliveryDays: item.deliveryDays,
          reliability: item.supplierId?.reliabilityScore || 85,
          rating: item.supplierId?.rating || 8.0,
          totalScore: item.scores?.total || 80,
          isRecommended: item._id.toString() === recommended._id.toString()
        }))
      }
    });

  } catch (err) {
    res.status(500).json({ message: 'Error generating AI recommendation', error: err.message });
  }
};

