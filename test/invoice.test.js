'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');

const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

test('invoice and order pricing agree for an uncouponed default-rate line', () => {
  const order = {
    items: [{ name: 'Coffee', sku: 'COF-1', hsn: '0901', price: 100, qty: 1, gstRate: 18 }],
    coupon: ''
  };

  const invoiceFigures = invoice.computeInvoiceFigures(order);
  const orderFigures = pricing.computeTotals(order.items, order.coupon);

  assert.deepEqual(
    { subtotal: invoiceFigures.subtotal, tax: invoiceFigures.tax, total: invoiceFigures.total },
    { subtotal: orderFigures.subtotal, tax: orderFigures.tax, total: orderFigures.total }
  );
  assert.equal(invoiceFigures.cgst, 9);
  assert.equal(invoiceFigures.sgst, 9);
});

test('invoice totals and GST breakdown match order pricing for HSN and coupon orders', () => {
  const order = {
    items: [{ name: 'Tea', sku: 'TEA-1', hsn: '0902', price: 3000, qty: 1 }],
    coupon: 'WELCOME'
  };

  const invoiceFigures = invoice.computeInvoiceFigures(order);
  const orderFigures = pricing.computeTotals(order.items, order.coupon);

  assert.deepEqual(
    {
      subtotal: invoiceFigures.subtotal,
      discount: invoiceFigures.discount,
      tax: invoiceFigures.tax,
      cgst: invoiceFigures.cgst,
      sgst: invoiceFigures.sgst,
      total: invoiceFigures.total,
      rows: invoiceFigures.rows.map((row) => ({ gstPercent: row.gstPercent, lineTax: row.lineTax }))
    },
    {
      subtotal: orderFigures.subtotal,
      discount: orderFigures.discount,
      tax: orderFigures.tax,
      cgst: orderFigures.cgst,
      sgst: orderFigures.sgst,
      total: orderFigures.total,
      rows: orderFigures.lines.map((line) => ({ gstPercent: line.gstPercent, lineTax: line.tax }))
    }
  );
});

test('invoice resolves GST from HSN when saved line omits gstRate', () => {
  // Saved order lines contain HSN but not gstRate. HSN 1006 resolves to 5% in order pricing.
  const order = {
    items: [{ name: 'Rice', sku: 'GRN-1', hsn: '1006', price: 100, qty: 1 }],
    coupon: ''
  };

  const invoiceFigures = invoice.computeInvoiceFigures(order);
  const orderFigures = pricing.computeTotals(order.items, order.coupon);

  assert.equal(invoiceFigures.rows[0].gstPercent, 5);
  assert.equal(invoiceFigures.tax, 5);
  assert.equal(invoiceFigures.total, 105);
  assert.equal(orderFigures.lines[0].gstPercent, 5);
  assert.equal(orderFigures.tax, 5);
  assert.equal(orderFigures.total, 105);
});

test('invoice applies the coupon cap and calculates GST on discounted taxable amount', () => {
  const order = {
    items: [{ name: 'Tea', sku: 'TEA-1', hsn: '0902', price: 3000, qty: 1 }],
    coupon: 'WELCOME'
  };

  const invoiceFigures = invoice.computeInvoiceFigures(order);
  const orderFigures = pricing.computeTotals(order.items, order.coupon);

  assert.equal(orderFigures.discount, 100);
  assert.equal(orderFigures.tax, 522);
  assert.equal(orderFigures.total, 3422);
  assert.equal(invoiceFigures.discount, orderFigures.discount);
  assert.equal(invoiceFigures.tax, orderFigures.tax);
  assert.equal(invoiceFigures.total, orderFigures.total);
  assert.equal(invoiceFigures.rows[0].lineTax, orderFigures.lines[0].tax);
});

test('invoice renders a reconciliation notice when stored billed total differs', () => {
  const html = invoice.render({
    id: 42,
    date: '01/01/2026',
    customer: 'Walk-in',
    paymentMode: 'cash',
    status: 'completed',
    total: 110,
    items: [{ name: 'Rice', sku: 'GRN-1', hsn: '1006', price: 100, qty: 1 }],
    coupon: ''
  });

  assert.match(html, /Accountant Reconciliation Notice/);
  assert.match(html, /Invoice computed total \(₹105\.00\)/);
  assert.match(html, /Order Ledger recorded total \(₹110\.00\)/);
});
