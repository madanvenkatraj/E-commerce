import { isValidPhone, isValidPincode } from './format.js';

// Returns a map of field name -> message for every required address field
// that is missing or invalid. An empty object means the address is valid.
export const validateAddress = (form) => {
  const e = {};
  if (!form.name.trim()) e.name = 'Enter the full name of the person receiving the order';
  if (!isValidPhone(form.phone)) e.phone = 'Enter a 10-digit mobile number';
  if (!isValidPincode(form.pincode)) e.pincode = 'Enter a valid 6-digit pin code';
  if (!form.city.trim()) e.city = 'Enter the city for this address';
  if (!form.line1.trim()) e.line1 = 'Enter house number and street';
  if (!form.state) e.state = 'Select a state';
  return e;
};
