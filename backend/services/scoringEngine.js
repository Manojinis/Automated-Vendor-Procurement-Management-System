/**
 * Smart Supplier Scoring Engine
 * Calculates a normalized score (0-100) based on quotation details and historical supplier performance.
 * 
 * Default Weighting:
 * - Price: 30%
 * - Quality: 25%
 * - Delivery: 20%
 * - Reliability: 15%
 * - Payment Terms: 10%
 */

const WEIGHTS = {
  price: 0.30,
  quality: 0.25,
  delivery: 0.20,
  reliability: 0.15,
  paymentTerms: 0.10
};

export const calculateScores = (quotations, suppliersPerformance) => {
  if (!quotations || quotations.length === 0) return [];

  // Find min/max values for normalization
  const prices = quotations.map(q => q.unitPrice);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  
  const deliveryDays = quotations.map(q => q.deliveryDays);
  const minDelivery = Math.min(...deliveryDays);
  const maxDelivery = Math.max(...deliveryDays);

  const scoredQuotations = quotations.map(quotation => {
    const supplierPerf = suppliersPerformance.find(p => p.supplierId.toString() === quotation.supplierId._id.toString());
    
    // 1. Price Score (Lower is better)
    // If all prices are the same, score is 100
    let priceScore = 100;
    if (maxPrice > minPrice) {
      priceScore = 100 - ((quotation.unitPrice - minPrice) / (maxPrice - minPrice) * 100);
    }

    // 2. Delivery Score (Lower is better)
    let deliveryScore = 100;
    if (maxDelivery > minDelivery) {
      deliveryScore = 100 - ((quotation.deliveryDays - minDelivery) / (maxDelivery - minDelivery) * 100);
    }

    // 3. Quality Score (Provided out of 10)
    const qualityScore = (quotation.qualityRating / 10) * 100;

    // 4. Reliability Score (Historical performance, fallback to 80 if no history)
    const reliabilityScore = supplierPerf && supplierPerf.reliabilityScore > 0 ? supplierPerf.reliabilityScore : 80;

    // 5. Payment Terms Score (Simple heuristic)
    let paymentScore = 50; // Default
    const terms = (quotation.paymentTerms || '').toLowerCase();
    if (terms.includes('advance') || terms.includes('100%')) paymentScore = 30;
    else if (terms.includes('credit') || terms.includes('net 30') || terms.includes('30 days')) paymentScore = 100;
    else if (terms.includes('net 15') || terms.includes('15 days') || terms.includes('50%')) paymentScore = 70;

    // Calculate final weighted score
    const finalScore = Math.round(
      (priceScore * WEIGHTS.price) +
      (qualityScore * WEIGHTS.quality) +
      (deliveryScore * WEIGHTS.delivery) +
      (reliabilityScore * WEIGHTS.reliability) +
      (paymentScore * WEIGHTS.paymentTerms)
    );

    // Generate Explanation
    const reasons = [];
    if (priceScore >= 90) reasons.push("Highly competitive price.");
    if (deliveryScore >= 90) reasons.push("Fastest delivery time.");
    if (qualityScore >= 90) reasons.push("Strong quality rating.");
    if (reliabilityScore >= 90) reasons.push("Excellent historical reliability.");
    
    if (reasons.length === 0) {
      reasons.push("Average overall profile.");
    }

    return {
      ...quotation.toObject(),
      scores: {
        total: finalScore,
        priceScore: Math.round(priceScore),
        qualityScore: Math.round(qualityScore),
        deliveryScore: Math.round(deliveryScore),
        reliabilityScore: Math.round(reliabilityScore),
        paymentScore: Math.round(paymentScore)
      },
      recommendationReason: reasons.join(' ')
    };
  });

  // Sort by highest score
  return scoredQuotations.sort((a, b) => b.scores.total - a.scores.total);
};
