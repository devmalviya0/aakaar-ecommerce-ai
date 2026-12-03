const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email) {
  if (!email || !email.trim()) return 'Email address is required.';
  if (!EMAIL_REGEX.test(email.trim())) return 'Please enter a valid email address.';
  return '';
}

export function validateRequired(value, label) {
  if (!value || !String(value).trim()) return `${label} is required.`;
  return '';
}

export function validatePassword(password) {
  if (!password) return 'Password is required.';
  if (password.length < 6) return 'Password must be at least 6 characters.';
  return '';
}

export function validateCheckoutForm(form) {
  const errors = {};
  const nameErr = validateRequired(form.fullName, 'Full name');
  const emailErr = validateEmail(form.email);
  const addressErr = validateRequired(form.address, 'Street address');
  const cityErr = validateRequired(form.city, 'City');
  const postalErr = validateRequired(form.postalCode, 'Postal code');

  if (nameErr) errors.fullName = nameErr;
  if (emailErr) errors.email = emailErr;
  if (addressErr) errors.address = addressErr;
  if (cityErr) errors.city = cityErr;
  if (postalErr) errors.postalCode = postalErr;
  if (!postalErr && !/^[A-Za-z0-9\s-]{4,10}$/.test(form.postalCode.trim())) {
    errors.postalCode = 'Enter a valid 4–10 character postal code.';
  }
  return errors;
}

export function validateProductForm(form) {
  const errors = {};
  if (!form.name.trim()) errors.name = 'Product name is required.';
  if (!form.category) errors.category = 'Category is required.';
  if (!form.price || Number(form.price) <= 0) errors.price = 'Price must be greater than 0.';
  if (form.stock === '' || Number(form.stock) < 0) errors.stock = 'Stock cannot be negative.';
  if (!form.shortDescription.trim()) errors.shortDescription = 'Short description is required.';
  return errors;
}
