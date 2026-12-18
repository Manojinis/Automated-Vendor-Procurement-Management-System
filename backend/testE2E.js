const API_URL = 'http://127.0.0.1:5188/api';

async function request(path, method = 'GET', body = null) {
  const options = { method, headers: { 'Content-Type': 'application/json' } };
  if (body) options.body = JSON.stringify(body);
  const res = await fetch(`${API_URL}${path}`, options);
  if (!res.ok) {
    const errorBody = await res.text();
    throw new Error(`HTTP error! status: ${res.status}, body: ${errorBody}`);
  }
  return await res.json();
}

async function runDiagnostics() {
  console.log('--- STARTING SYSTEM DIAGNOSTICS ---');
  let diagnostics = [];

  try {
    console.log('1. Checking Suppliers API...');
    const suppliers = await request('/suppliers');
    if (suppliers.length === 0) throw new Error('No suppliers found. Is the DB seeded?');
    diagnostics.push('✅ Suppliers API is working');

    console.log('2. Creating a test Purchase Request...');
    const pr = await request('/purchase-requests', 'POST', {
      requestNumber: `PR-TEST-${Math.floor(Math.random() * 1000)}`,
      requestedBy: 'Test Runner',
      department: 'QA',
      material: 'Test Tempered Glass',
      quantity: 50,
      unit: 'sq ft',
      requiredDate: new Date(Date.now() + 86400000 * 7),
      priority: 'High',
      notes: 'Automated test'
    });
    diagnostics.push('✅ Purchase Request creation is working');

    console.log('3. Simulating Quotations from 2 suppliers...');
    const supplier1 = suppliers[0]._id;
    const supplier2 = suppliers[1]._id;

    await request('/quotations', 'POST', {
      purchaseRequestId: pr._id,
      supplierId: supplier1,
      material: pr.material,
      quantity: 50,
      unitPrice: 150,
      totalPrice: 150 * 50,
      deliveryDays: 5,
      paymentTerms: 'Net 30'
    });

    const q2 = await request('/quotations', 'POST', {
      purchaseRequestId: pr._id,
      supplierId: supplier2,
      material: pr.material,
      quantity: 50,
      unitPrice: 140,
      totalPrice: 140 * 50,
      deliveryDays: 7,
      paymentTerms: 'Advance'
    });
    diagnostics.push('✅ Quotation creation is working');

    console.log('4. Testing AI Scoring Engine...');
    const compareRes = await request(`/quotations/compare/${pr._id}`);
    if (!compareRes.recommendedQuotationId) throw new Error('Scoring engine did not return a recommendation');
    diagnostics.push('✅ Scoring Engine successfully evaluated quotes');

    console.log('5. Creating Purchase Order from winning quote...');
    const po = await request('/purchase-orders', 'POST', {
      purchaseRequestId: pr._id,
      supplierId: q2.supplierId,
      quotationId: q2._id,
      totalAmount: q2.totalPrice,
      expectedDeliveryDate: new Date(Date.now() + 86400000 * 7)
    });
    diagnostics.push('✅ Purchase Order creation is working');

    console.log('6. Checking Analytics Engine...');
    const analyticsRes = await request('/analytics/spend');
    if (!analyticsRes.spendBySupplier) throw new Error('Analytics failed');
    diagnostics.push('✅ Analytics engine is responsive');

    console.log('\n--- DIAGNOSTICS PASSED SUCCESSFULLY ---');
    diagnostics.forEach(d => console.log(d));

  } catch (error) {
    console.error('\n❌ DIAGNOSTIC FAILURE:');
    console.error(error.message);
  }
}

runDiagnostics();
