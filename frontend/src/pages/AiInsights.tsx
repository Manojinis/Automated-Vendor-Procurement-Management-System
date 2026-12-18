import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Sparkles, 
  Trophy, 
  CheckCircle2, 
  Clock, 
  IndianRupee, 
  ShieldCheck, 
  AlertTriangle, 
  ArrowRight, 
  Sliders, 
  Star, 
  TrendingUp, 
  Cpu, 
  Layers, 
  Loader2,
  Zap,
  Building2,
  Compass
} from 'lucide-react';
import api from '../services/api';

export default function AiInsights() {
  const navigate = useNavigate();

  const [purchaseRequests, setPurchaseRequests] = useState<any[]>([]);
  const [selectedPrId, setSelectedPrId] = useState<string>('');
  const [preference, setPreference] = useState<'balanced' | 'price' | 'delivery' | 'quality'>('balanced');
  
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisStep, setAnalysisStep] = useState<string>('');
  const [recommendationData, setRecommendationData] = useState<any>(null);
  
  const [creatingPo, setCreatingPo] = useState<boolean>(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Fetch purchase requests list on mount
  useEffect(() => {
    api.get('/purchase-requests')
      .then((res) => {
        setPurchaseRequests(res.data || []);
        if (res.data && res.data.length > 0) {
          setSelectedPrId(res.data[0]._id);
        }
      })
      .catch((err) => console.error(err));
  }, []);

  // Run AI Recommendation analysis
  const runAiAnalysis = (prId?: string, pref?: string) => {
    const targetId = prId || selectedPrId;
    const targetPref = pref || preference;

    setIsAnalyzing(true);
    setRecommendationData(null);
    setAnalysisStep('Scanning vendor quotes & specifications...');

    setTimeout(() => {
      setAnalysisStep('Evaluating price efficiency vs market baseline...');
    }, 400);

    setTimeout(() => {
      setAnalysisStep('Checking historical vendor reliability & lead times...');
    }, 800);

    setTimeout(() => {
      setAnalysisStep('Synthesizing optimal AI recommendation matrix...');
    }, 1200);

    setTimeout(() => {
      api.get(`/analytics/recommendation`, {
        params: { requestId: targetId, preference: targetPref }
      })
        .then((res) => {
          setRecommendationData(res.data);
        })
        .catch((err) => {
          console.error(err);
        })
        .finally(() => {
          setIsAnalyzing(false);
        });
    }, 1600);
  };

  // Auto-run initial analysis when PRs load
  useEffect(() => {
    if (selectedPrId) {
      runAiAnalysis(selectedPrId, preference);
    }
  }, [selectedPrId]);

  const handleSelectPreference = (newPref: 'balanced' | 'price' | 'delivery' | 'quality') => {
    setPreference(newPref);
    if (selectedPrId) {
      runAiAnalysis(selectedPrId, newPref);
    }
  };

  // Create PO from recommended quotation
  const handleCreatePoFromAi = async () => {
    if (!recommendationData?.recommendation?.recommendedSupplier) return;
    const rec = recommendationData.recommendation.recommendedSupplier;
    const pr = recommendationData.purchaseRequest;

    setCreatingPo(true);
    try {
      const payload = {
        quotationId: rec._id,
        supplierId: rec.supplierId._id,
        purchaseRequestId: pr?.id || selectedPrId,
        expectedDeliveryDate: new Date(Date.now() + (rec.deliveryDays || 7) * 24 * 60 * 60 * 1000).toISOString(),
        items: [{
          materialName: rec.material || pr?.material || 'Material',
          quantity: rec.quantity || pr?.quantity || 1,
          unitPrice: rec.unitPrice,
          totalPrice: rec.totalPrice
        }],
        totalAmount: rec.totalPrice,
        notes: `AI-Recommended PO generated from AI Insights Engine (Score: ${recommendationData.recommendation.overallScore}/100)`
      };

      const res = await api.post('/purchase-orders', payload);
      setSuccessMsg(`Purchase Order (${res.data.poNumber}) created for ${rec.supplierId.supplierName}!`);
      setTimeout(() => {
        setSuccessMsg(null);
        navigate('/orders');
      }, 1800);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to create Purchase Order');
    } finally {
      setCreatingPo(false);
    }
  };

  const recData = recommendationData?.recommendation;
  const currentPr = recommendationData?.purchaseRequest;
  const winner = recData?.recommendedSupplier;
  const winnerSupplier = winner?.supplierId;

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12 font-sans">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900 text-white p-8 rounded-3xl border border-slate-800 shadow-2xl relative overflow-hidden">
        <div className="absolute -top-12 -right-12 w-64 h-64 bg-primary-600/20 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-12 left-1/3 w-64 h-64 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary-500/20 border border-primary-500/30 rounded-full text-primary-300 text-xs font-semibold uppercase tracking-wider">
            <Cpu className="w-3.5 h-3.5 text-primary-400" />
            Hackathon Procurement AI Engine
          </div>
          <h1 className="text-3xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-100 to-slate-400">
            AI Supplier Recommendation
          </h1>
          <p className="text-slate-400 text-sm max-w-2xl">
            Real-time decision matrix analyzing unit costs, lead times, quality ratings, and historical vendor reliability scores across all submitted quotations.
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-3">
          <div className="p-3 bg-slate-800/80 rounded-2xl border border-slate-700/80 backdrop-blur-sm flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-lg">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[10px] text-slate-400 font-semibold uppercase">Smart Decisioning</div>
              <div className="text-xs font-bold text-white">Multi-Factor Scoring</div>
            </div>
          </div>
        </div>
      </div>

      {successMsg && (
        <div className="bg-emerald-500 text-white p-4 rounded-2xl shadow-xl flex items-center gap-3 animate-in fade-in slide-in-from-top duration-300">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          <span className="font-semibold text-sm">{successMsg}</span>
        </div>
      )}

      {/* Control Panel: PR Selection & Priority Preference Tabs */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-end">
          {/* Purchase Request Dropdown */}
          <div className="md:col-span-6 space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-2">
              <Layers className="w-4 h-4 text-primary-600" />
              Select Material / Purchase Request to Evaluate
            </label>
            <select
              value={selectedPrId}
              onChange={(e) => setSelectedPrId(e.target.value)}
              className="w-full p-3 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm font-semibold text-slate-800 transition-all cursor-pointer"
            >
              {purchaseRequests.map((pr) => (
                <option key={pr._id} value={pr._id}>
                  {pr.requestNumber} — {pr.material} ({pr.quantity} {pr.unit}) — {pr.priority} Priority
                </option>
              ))}
            </select>
          </div>

          {/* AI Recommendation Action Button */}
          <div className="md:col-span-6 flex justify-start md:justify-end">
            <button
              onClick={() => runAiAnalysis()}
              disabled={isAnalyzing}
              className="w-full md:w-auto px-6 py-3.5 bg-gradient-to-r from-primary-600 via-indigo-600 to-purple-600 hover:from-primary-500 hover:to-purple-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer group disabled:opacity-60"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Analyzing Vendor Quotes...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-300 animate-bounce" />
                  ✨ Get AI Recommendation
                </>
              )}
            </button>
          </div>
        </div>

        {/* Priority Strategy Weight Tabs */}
        <div className="pt-4 border-t border-slate-100">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5" />
              AI Scoring Priority Focus:
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button
              onClick={() => handleSelectPreference('balanced')}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition-all border text-center cursor-pointer ${
                preference === 'balanced'
                  ? 'bg-slate-900 text-white border-slate-900 shadow-md'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              ⚖️ Balanced (Recommended)
            </button>
            <button
              onClick={() => handleSelectPreference('price')}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition-all border text-center cursor-pointer ${
                preference === 'price'
                  ? 'bg-slate-900 text-white border-slate-900 shadow-md'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              💰 Lowest Cost Focus
            </button>
            <button
              onClick={() => handleSelectPreference('delivery')}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition-all border text-center cursor-pointer ${
                preference === 'delivery'
                  ? 'bg-slate-900 text-white border-slate-900 shadow-md'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              ⚡ Speed & Delivery Focus
            </button>
            <button
              onClick={() => handleSelectPreference('quality')}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition-all border text-center cursor-pointer ${
                preference === 'quality'
                  ? 'bg-slate-900 text-white border-slate-900 shadow-md'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              ⭐ Quality & Reliability Focus
            </button>
          </div>
        </div>
      </div>

      {/* AI Analyzing Progress State */}
      {isAnalyzing && (
        <div className="bg-slate-900 rounded-3xl p-12 text-center text-white border border-slate-800 shadow-2xl relative overflow-hidden animate-in fade-in duration-300">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-primary-600/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="relative z-10 flex flex-col items-center space-y-4 max-w-md mx-auto">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-primary-600 to-indigo-500 flex items-center justify-center text-white shadow-xl shadow-primary-500/30 animate-spin">
              <Cpu className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold">Evaluating Supplier Matrix</h3>
            <p className="text-sm text-primary-300 font-medium animate-pulse">{analysisStep}</p>
            <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden border border-slate-700">
              <div className="bg-gradient-to-r from-primary-500 via-indigo-500 to-emerald-400 h-full w-3/4 animate-pulse"></div>
            </div>
          </div>
        </div>
      )}

      {/* AI Recommendation Showcase Results */}
      {!isAnalyzing && recData && winner && (
        <div className="space-y-8 animate-in fade-in zoom-in-95 duration-300">
          
          {/* Main AI Recommendation Card */}
          <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 rounded-3xl border border-indigo-500/30 text-white p-8 shadow-2xl relative overflow-hidden">
            {/* Top Glow & Badge */}
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 pb-6 border-b border-slate-800/80">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500/20 border border-amber-500/40 rounded-full text-amber-300 text-xs font-bold tracking-wider uppercase">
                  <Trophy className="w-4 h-4 text-amber-400" />
                  🏆 Recommended Supplier Winner
                </div>
                <h2 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
                  {winnerSupplier?.supplierName || 'Recommended Supplier'}
                  <span className="text-xs font-semibold px-3 py-1 bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 rounded-full">
                    {winnerSupplier?.location || 'Verified Partner'}
                  </span>
                </h2>
                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300 font-medium">
                  <span className="flex items-center gap-1.5 text-amber-300">
                    <Star className="w-4 h-4 fill-amber-300" />
                    Rating: {winnerSupplier?.rating || 9.2} / 10
                  </span>
                  <span className="text-slate-500">•</span>
                  <span className="text-emerald-400 flex items-center gap-1">
                    <ShieldCheck className="w-4 h-4" />
                    Reliability: {winnerSupplier?.reliabilityScore || 95}%
                  </span>
                  <span className="text-slate-500">•</span>
                  <span className="text-slate-300">
                    Material: <strong className="text-white">{winner.material || currentPr?.material}</strong>
                  </span>
                </div>
              </div>

              {/* Overall Score Badge */}
              <div className="bg-slate-800/90 border border-slate-700/80 p-5 rounded-2xl text-center min-w-[140px] shadow-xl backdrop-blur-md">
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">AI Match Score</div>
                <div className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-indigo-300">
                  {recData.overallScore}
                  <span className="text-base font-normal text-slate-400">/100</span>
                </div>
              </div>
            </div>

            {/* AI Explanation Banner */}
            <div className="my-6 p-5 rounded-2xl bg-indigo-950/60 border border-indigo-500/30 backdrop-blur-sm relative">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-300 flex-shrink-0 mt-0.5">
                  <Sparkles className="w-4 h-4 text-amber-300" />
                </div>
                <div className="space-y-1">
                  <div className="text-xs font-bold uppercase tracking-wider text-indigo-300">AI Recommendation Executive Summary</div>
                  <p className="text-sm text-slate-200 leading-relaxed font-medium">
                    “{recData.aiExplanation}”
                  </p>
                </div>
              </div>
            </div>

            {/* Key Decision Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
              {/* Best Price Metric */}
              <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 backdrop-blur-sm space-y-1">
                <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
                  <span className="flex items-center gap-1.5"><IndianRupee className="w-3.5 h-3.5 text-emerald-400" /> Unit Cost</span>
                  {recData.bestPrice?.isWinner && (
                    <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 text-[10px] font-bold rounded-md">Best Price</span>
                  )}
                </div>
                <div className="text-2xl font-bold text-white">₹{winner.unitPrice?.toLocaleString()}</div>
                <div className="text-[11px] text-slate-400">Total: ₹{winner.totalPrice?.toLocaleString()} ({winner.quantity || currentPr?.quantity} {currentPr?.unit || 'units'})</div>
              </div>

              {/* Delivery Speed Metric */}
              <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 backdrop-blur-sm space-y-1">
                <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
                  <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-indigo-400" /> Lead Time</span>
                  {recData.fastestDelivery?.isWinner && (
                    <span className="px-2 py-0.5 bg-indigo-500/20 text-indigo-300 text-[10px] font-bold rounded-md">Fastest</span>
                  )}
                </div>
                <div className="text-2xl font-bold text-white">{winner.deliveryDays} Days</div>
                <div className="text-[11px] text-slate-400">Delivery lead time</div>
              </div>

              {/* Reliability Metric */}
              <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 backdrop-blur-sm space-y-1">
                <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
                  <span className="flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5 text-purple-400" /> Vendor Score</span>
                </div>
                <div className="text-2xl font-bold text-white">{winnerSupplier?.reliabilityScore || 95}%</div>
                <div className="text-[11px] text-slate-400">Historical delivery compliance</div>
              </div>

              {/* Payment Terms Metric */}
              <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 backdrop-blur-sm space-y-1">
                <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
                  <span className="flex items-center gap-1.5"><TrendingUp className="w-3.5 h-3.5 text-amber-400" /> Payment Terms</span>
                </div>
                <div className="text-xl font-bold text-white truncate">{winner.paymentTerms || 'Net 30'}</div>
                <div className="text-[11px] text-slate-400">Cash-flow friendly</div>
              </div>
            </div>

            {/* Why Recommended Bullets & CTA */}
            <div className="mt-8 pt-6 border-t border-slate-800/80 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Key AI Recommendation Factors</div>
                <div className="flex flex-wrap gap-2">
                  {recData.whyRecommended?.map((reason: string, idx: number) => (
                    <span key={idx} className="px-3 py-1.5 bg-slate-800 border border-slate-700/70 rounded-xl text-xs text-slate-200 font-medium flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      {reason}
                    </span>
                  ))}
                </div>
              </div>

              <button
                onClick={handleCreatePoFromAi}
                disabled={creatingPo}
                className="w-full md:w-auto px-7 py-3.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-emerald-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {creatingPo ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Generating Order...
                  </>
                ) : (
                  <>
                    Create Purchase Order
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Alternative Supplier (Runner-Up) Card */}
          {recData.alternative && recData.alternative.supplier && (
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600 font-bold text-sm">
                    #2
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Alternative Recommended Supplier</div>
                    <h3 className="text-lg font-bold text-slate-900">
                      {recData.alternative.supplier.supplierId?.supplierName || 'Runner-Up Supplier'}
                    </h3>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-500 font-semibold">Runner-Up Score</div>
                  <div className="text-2xl font-bold text-slate-800">{recData.alternative.score} / 100</div>
                </div>
              </div>

              {recData.alternative.analysis && (
                <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl text-xs font-medium text-slate-700 flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                  <span><strong>AI Trade-Off Analysis:</strong> {recData.alternative.analysis}</span>
                </div>
              )}
            </div>
          )}

          {/* Complete Supplier Quotation Comparison Table */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Evaluated Supplier Matrix</h3>
                <p className="text-xs text-slate-500">Side-by-side performance scores across all submitted quotations</p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-3 px-4">Supplier</th>
                    <th className="py-3 px-4">Unit Price</th>
                    <th className="py-3 px-4">Total Cost</th>
                    <th className="py-3 px-4">Delivery Lead Time</th>
                    <th className="py-3 px-4">Reliability</th>
                    <th className="py-3 px-4">AI Score</th>
                    <th className="py-3 px-4 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm font-medium">
                  {recData.comparisonList?.map((item: any) => (
                    <tr key={item.quotationId} className={item.isRecommended ? 'bg-emerald-50/50 font-semibold' : 'hover:bg-slate-50/50'}>
                      <td className="py-3.5 px-4 flex items-center gap-2">
                        <Building2 className={`w-4 h-4 ${item.isRecommended ? 'text-emerald-600' : 'text-slate-400'}`} />
                        <span className="text-slate-900">{item.supplierName}</span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-800">₹{item.unitPrice?.toLocaleString()}</td>
                      <td className="py-3.5 px-4 text-slate-900 font-bold">₹{item.totalPrice?.toLocaleString()}</td>
                      <td className="py-3.5 px-4 text-slate-700">{item.deliveryDays} Days</td>
                      <td className="py-3.5 px-4 text-emerald-600">{item.reliability}%</td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <div className="w-16 bg-slate-200 h-2 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${item.isRecommended ? 'bg-emerald-500' : 'bg-slate-500'}`}
                              style={{ width: `${item.totalScore}%` }}
                            ></div>
                          </div>
                          <span className="text-xs font-bold text-slate-800">{item.totalScore}/100</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {item.isRecommended ? (
                          <span className="px-2.5 py-1 bg-emerald-500 text-white text-xs font-bold rounded-lg inline-flex items-center gap-1">
                            <Trophy className="w-3 h-3" /> Winner
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">Evaluated</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Supplier Discovery Insight Card */}
          <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 border border-indigo-500/30 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-300 flex-shrink-0">
                <Compass className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <div className="text-xs font-bold uppercase tracking-wider text-amber-400">📍 Supplier Discovery Insight</div>
                <h4 className="text-base font-bold text-white">Expand Your Local Supply Network</h4>
                <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
                  No competitive quotation was found for your recent procurement requirements? We detected potential nearby suppliers within 10 km that can provide competitive quotes for <strong>{currentPr?.material || 'your materials'}</strong>.
                </p>
              </div>
            </div>
            <button
              onClick={() => navigate(`/discover?pr=${selectedPrId}&material=${encodeURIComponent(currentPr?.material || '')}`)}
              className="px-5 py-3 bg-gradient-to-r from-primary-600 to-indigo-600 hover:from-primary-500 hover:to-indigo-500 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              📍 Find Nearby Suppliers →
            </button>
          </div>

        </div>
      )}
    </div>
  );
}
