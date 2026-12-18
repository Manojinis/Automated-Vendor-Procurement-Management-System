import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { ShieldCheck, Clock, IndianRupee, Plus, X, Loader2, CheckCircle2, Compass, Award } from 'lucide-react';
import api from '../services/api';

export default function Quotations() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const prId = searchParams.get('pr');
  
  const [purchaseRequests, setPurchaseRequests] = useState<any[]>([]);
  const [selectedPr, setSelectedPr] = useState<string>(prId || '');
  const [comparisonData, setComparisonData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleNavigateToDiscovery = () => {
    const currentPr = purchaseRequests.find(p => p._id === selectedPr);
    const mat = currentPr ? encodeURIComponent(currentPr.material) : '';
    navigate(`/discover?pr=${selectedPr}&material=${mat}`);
  };
  
  // Modals & Action states
  const [showAddQuoteModal, setShowAddQuoteModal] = useState(false);
  const [creatingPoForId, setCreatingPoForId] = useState<string | null>(null);
  const [submittingQuote, setSubmittingQuote] = useState(false);
  const [suppliersList, setSuppliersList] = useState<any[]>([]);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // New Quote Form State
  const [quoteForm, setQuoteForm] = useState({
    supplierId: '',
    unitPrice: 150,
    deliveryDays: 5,
    paymentTerms: 'Net 30',
    notes: ''
  });

  const fetchPRs = () => {
    api.get('/purchase-requests').then(res => {
      setPurchaseRequests(res.data);
      if (!selectedPr && res.data.length > 0) {
        setSelectedPr(res.data[0]._id);
      }
    });
  };

  const fetchSuppliers = () => {
    api.get('/suppliers').then(res => {
      setSuppliersList(res.data);
      if (res.data.length > 0) {
        setQuoteForm(prev => ({ ...prev, supplierId: res.data[0]._id }));
      }
    });
  };

  const loadComparison = (prIdToLoad: string) => {
    if (prIdToLoad) {
      setLoading(true);
      api.get(`/quotations/compare/${prIdToLoad}`)
        .then(res => setComparisonData(res.data))
        .catch(err => console.error(err))
        .finally(() => setLoading(false));
    } else {
      setComparisonData(null);
    }
  };

  useEffect(() => {
    fetchPRs();
    fetchSuppliers();
  }, []);

  useEffect(() => {
    if (selectedPr) {
      loadComparison(selectedPr);
    }
  }, [selectedPr]);

  const handleSelectAndCreatePO = async (q: any) => {
    const currentPr = purchaseRequests.find(p => p._id === selectedPr);
    if (!currentPr) return;

    setCreatingPoForId(q._id);
    try {
      const payload = {
        quotationId: q._id,
        supplierId: q.supplierId._id,
        purchaseRequestId: selectedPr,
        expectedDeliveryDate: new Date(Date.now() + (q.deliveryDays || 7) * 24 * 60 * 60 * 1000).toISOString(),
        items: [{
          materialName: currentPr.material,
          quantity: currentPr.quantity,
          unitPrice: q.unitPrice,
          totalPrice: q.totalPrice
        }],
        totalAmount: q.totalPrice,
        notes: `Auto-generated PO based on quotation score (${q.scores?.total || 'N/A'}/100)`
      };

      const res = await api.post('/purchase-orders', payload);
      setSuccessMessage(`Purchase Order (${res.data.poNumber}) created successfully!`);
      setTimeout(() => {
        setSuccessMessage(null);
        navigate('/orders');
      }, 1800);
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to create Purchase Order.');
    } finally {
      setCreatingPoForId(null);
    }
  };

  const handleAddQuotation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPr || !quoteForm.supplierId || !quoteForm.unitPrice) {
      alert('Please fill out all quotation details.');
      return;
    }

    const currentPr = purchaseRequests.find(p => p._id === selectedPr);
    if (!currentPr) return;

    setSubmittingQuote(true);
    try {
      const payload = {
        purchaseRequestId: selectedPr,
        supplierId: quoteForm.supplierId,
        unitPrice: Number(quoteForm.unitPrice),
        quantity: Number(currentPr.quantity),
        deliveryDays: Number(quoteForm.deliveryDays),
        paymentTerms: quoteForm.paymentTerms,
        notes: quoteForm.notes
      };

      await api.post('/quotations', payload);
      setShowAddQuoteModal(false);
      setSuccessMessage('New quotation added successfully!');
      setTimeout(() => setSuccessMessage(null), 3000);
      loadComparison(selectedPr);
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to add quotation.');
    } finally {
      setSubmittingQuote(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Quotation Comparison</h1>
          <p className="text-slate-500 text-xs font-medium mt-0.5">Compare vendor quotes side-by-side with smart multi-factor scoring.</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={handleNavigateToDiscovery}
            className="bg-slate-900 hover:bg-slate-800 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-2 cursor-pointer"
          >
            <Compass className="w-4 h-4 text-primary-400" /> 📍 Find Nearby Suppliers
          </button>
          {selectedPr && (
            <button 
              onClick={() => setShowAddQuoteModal(true)}
              className="bg-primary-500 hover:bg-primary-600 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md shadow-primary-500/20 flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add Quotation
            </button>
          )}
        </div>
      </div>

      {successMessage && (
        <div className="bg-emerald-500 text-white p-4 rounded-2xl shadow-lg flex items-center gap-3 animate-in fade-in slide-in-from-top duration-300">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          <span className="font-bold text-xs">{successMessage}</span>
        </div>
      )}

      {/* PR Selector Card */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-2">
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">Select Purchase Request to Compare</label>
        <select 
          value={selectedPr} 
          onChange={(e) => setSelectedPr(e.target.value)}
          className="w-full md:w-1/2 p-3 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/50 text-xs font-bold text-slate-800 cursor-pointer"
        >
          <option value="">-- Select a Purchase Request --</option>
          {purchaseRequests.map(pr => (
            <option key={pr._id} value={pr._id}>
              {pr.requestNumber} - {pr.material} ({pr.quantity} {pr.unit})
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="text-center p-12 text-slate-500 flex items-center justify-center gap-3 bg-white rounded-2xl border border-slate-200/80">
          <Loader2 className="w-5 h-5 animate-spin text-primary-500" />
          <span className="text-xs font-semibold">Running multi-factor scoring engine & comparing vendor quotes...</span>
        </div>
      ) : comparisonData && comparisonData.quotations && comparisonData.quotations.length > 0 ? (
        <div className="space-y-6">
          
          {/* Smart Recommendation Banner */}
          {comparisonData.recommendedQuotationId && (
            <div className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-2xl p-6 text-white shadow-md relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="z-10 flex-1">
                <div className="flex items-center gap-2 text-emerald-100 text-xs font-bold uppercase tracking-wider mb-1">
                  <Award className="w-4 h-4 text-emerald-200" /> Smart AI Recommendation
                </div>
                <h2 className="text-2xl font-black mb-1">
                  {comparisonData.quotations.find((q: any) => q._id === comparisonData.recommendedQuotationId)?.supplierId.supplierName}
                </h2>
                <p className="text-emerald-50 text-xs md:text-sm max-w-3xl leading-relaxed">
                  {comparisonData.quotations.find((q: any) => q._id === comparisonData.recommendedQuotationId)?.recommendationReason}
                </p>
              </div>
              <div className="z-10 flex-shrink-0">
                <div className="bg-white text-emerald-700 px-6 py-3.5 rounded-xl text-center shadow-inner">
                  <div className="text-[10px] font-bold text-slate-400 uppercase mb-0.5">Match Score</div>
                  <div className="text-3xl font-black">
                    {comparisonData.quotations.find((q: any) => q._id === comparisonData.recommendedQuotationId)?.scores.total}
                    <span className="text-sm text-slate-400 font-normal">/100</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Side by side comparison cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {comparisonData.quotations.map((q: any) => {
              const isRecommended = q._id === comparisonData.recommendedQuotationId;
              const isCreatingThisPo = creatingPoForId === q._id;
              
              return (
                <div key={q._id} className={`bg-white rounded-2xl border-2 flex flex-col justify-between ${isRecommended ? 'border-emerald-500 shadow-md ring-2 ring-emerald-500/20' : 'border-slate-200/80 shadow-sm'}`}>
                  {isRecommended && (
                    <div className="bg-emerald-500 text-white text-center py-1.5 text-[11px] font-extrabold uppercase tracking-wider rounded-t-xl">
                      🏆 Recommended Winner
                    </div>
                  )}
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="font-extrabold text-base text-slate-900">{q.supplierId.supplierName}</h3>
                          <div className="text-xs font-bold text-primary-600 mt-0.5">Score: {q.scores.total}/100</div>
                        </div>
                        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center font-bold text-xs text-slate-600">
                          #{comparisonData.quotations.indexOf(q) + 1}
                        </div>
                      </div>
                      
                      <div className="text-2xl font-black text-slate-900 mb-5 pb-4 border-b border-slate-100">
                        ₹{q.totalPrice.toLocaleString()}
                        <span className="text-xs font-normal text-slate-500 block mt-0.5">₹{q.unitPrice.toLocaleString()} / unit</span>
                      </div>

                      <div className="space-y-3 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500 flex items-center gap-1.5"><Clock className="w-3.5 h-3.5"/> Delivery</span>
                          <span className="font-bold text-slate-900">{q.deliveryDays} Days</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500 flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5"/> Reliability</span>
                          <span className="font-bold text-emerald-600">{q.supplierId.reliabilityScore}%</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500 flex items-center gap-1.5"><IndianRupee className="w-3.5 h-3.5"/> Terms</span>
                          <span className="font-bold text-slate-900">{q.paymentTerms}</span>
                        </div>
                      </div>
                    </div>

                    <button 
                      onClick={() => handleSelectAndCreatePO(q)}
                      disabled={isCreatingThisPo}
                      className={`w-full mt-6 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
                        isRecommended 
                          ? 'bg-primary-500 hover:bg-primary-600 text-white shadow-md shadow-primary-500/20' 
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                      }`}
                    >
                      {isCreatingThisPo ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" /> Creating Order...
                        </>
                      ) : (
                        'Select & Create PO'
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      ) : selectedPr ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200/80 shadow-sm space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-500 mx-auto">
            <Compass className="w-7 h-7" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 mb-1">No Suitable Quotations Available</h3>
            <p className="text-slate-500 text-xs max-w-md mx-auto">
              No suitable supplier found in your current supplier network for this purchase requirement.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button 
              onClick={handleNavigateToDiscovery}
              className="bg-slate-900 hover:bg-slate-800 text-white px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-2 shadow-sm"
            >
              <Compass className="w-4 h-4 text-primary-400" />
              📍 Find Nearby Suppliers
            </button>
            <button 
              onClick={() => setShowAddQuoteModal(true)}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-5 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer inline-flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Add Manual Quotation
            </button>
          </div>
        </div>
      ) : null}

      {/* ADD QUOTATION MODAL */}
      {showAddQuoteModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden border border-slate-200 animate-in fade-in zoom-in duration-200">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">Add Supplier Quotation</h3>
                <p className="text-xs text-slate-500">Record a quote for the selected Purchase Request</p>
              </div>
              <button 
                onClick={() => setShowAddQuoteModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddQuotation} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Select Supplier *</label>
                <select 
                  value={quoteForm.supplierId}
                  onChange={(e) => setQuoteForm({...quoteForm, supplierId: e.target.value})}
                  className="w-full px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-primary-500/50 text-xs font-semibold"
                  required
                >
                  {suppliersList.map(sup => (
                    <option key={sup._id} value={sup._id}>
                      {sup.supplierName} (Reliability: {sup.reliabilityScore}%)
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Unit Price (₹) *</label>
                  <input 
                    type="number"
                    min="1"
                    value={quoteForm.unitPrice}
                    onChange={(e) => setQuoteForm({...quoteForm, unitPrice: parseFloat(e.target.value) || 0})}
                    className="w-full px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-primary-500/50 text-xs font-semibold"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Delivery Days *</label>
                  <input 
                    type="number"
                    min="1"
                    value={quoteForm.deliveryDays}
                    onChange={(e) => setQuoteForm({...quoteForm, deliveryDays: parseInt(e.target.value) || 0})}
                    className="w-full px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-primary-500/50 text-xs font-semibold"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Payment Terms</label>
                <input 
                  type="text"
                  placeholder="e.g. Net 30 / Advance 50%"
                  value={quoteForm.paymentTerms}
                  onChange={(e) => setQuoteForm({...quoteForm, paymentTerms: e.target.value})}
                  className="w-full px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-primary-500/50 text-xs font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Notes</label>
                <textarea 
                  rows={2}
                  placeholder="Additional specs..."
                  value={quoteForm.notes}
                  onChange={(e) => setQuoteForm({...quoteForm, notes: e.target.value})}
                  className="w-full px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-primary-500/50 text-xs font-semibold resize-none"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button 
                  type="button"
                  onClick={() => setShowAddQuoteModal(false)}
                  className="px-4 py-2.5 text-slate-600 hover:bg-slate-100 rounded-xl text-xs font-bold transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={submittingQuote}
                  className="bg-primary-500 hover:bg-primary-600 text-white px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md shadow-primary-500/20 flex items-center gap-2 disabled:opacity-50"
                >
                  {submittingQuote ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                  Submit Quotation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
