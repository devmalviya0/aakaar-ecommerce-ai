import assert from 'node:assert/strict';
import test from 'node:test';
import {
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
  formatINR,
} from '../src/utils/currency.js';
import {
  validateCheckoutForm,
  validateEmail,
  validatePassword,
  validateProductForm,
} from '../src/utils/validators.js';

test('formatINR formats Indian Rupee amounts accurately', () => {
  assert.equal(formatINR(1749), '₹1,749');
  assert.equal(formatINR(125000), '₹1,25,000');
  assert.equal(formatINR(0), '₹0');
  assert.equal(FREE_SHIPPING_THRESHOLD, 1499);
  assert.equal(STANDARD_SHIPPING_FEE, 99);
});

test('validateEmail and validatePassword reject invalid inputs', () => {
  assert.equal(validateEmail('ananya@example.com'), '');
  assert.notEqual(validateEmail('not-an-email'), '');
  assert.equal(validatePassword('Secret123'), '');
  assert.notEqual(validatePassword('123'), '');
});

test('validateCheckoutForm catches missing shipping fields and bad postal codes', () => {
  const invalid = validateCheckoutForm({
    fullName: '',
    email: 'bad',
    address: '',
    city: 'Bengaluru',
    postalCode: '12',
  });
  assert.ok(invalid.fullName);
  assert.ok(invalid.email);
  assert.ok(invalid.address);
  assert.ok(invalid.postalCode);

  const valid = validateCheckoutForm({
    fullName: 'Ananya Sharma',
    email: 'ananya@example.com',
    address: '14 Indiranagar',
    city: 'Bengaluru',
    postalCode: '560038',
  });
  assert.deepEqual(valid, {});
});

test('validateProductForm rejects negative stock or zero price', () => {
  const errors = validateProductForm({
    name: 'Lotus Lamp',
    category: 'led-floral-lamps',
    price: 0,
    stock: -1,
    shortDescription: '',
  });
  assert.ok(errors.price);
  assert.ok(errors.stock);
  assert.ok(errors.shortDescription);
});
