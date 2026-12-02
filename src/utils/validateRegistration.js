import { isValidEmail, isValidPhone } from './format.js';

export const passwordRules = [
  { id: 'len', label: 'At least 8 characters', test: (v) => v.length >= 8 },
  { id: 'num', label: 'One number', test: (v) => /\d/.test(v) },
  { id: 'let', label: 'One letter', test: (v) => /[a-z]/i.test(v) },
];

/**
 * Returns a map of field -> message for the Register form.
 * An empty object means the form may be submitted.
 */
export const validateRegistration = (form) => {
  const errs = {};
  if (form.name.trim().length < 2) errs.name = 'Enter your full name';
  if (!isValidEmail(form.email)) errs.email = 'Enter an email address like name@example.com';
  if (!isValidPhone(form.phone)) errs.phone = 'Enter a 10-digit Indian mobile number';
  if (!passwordRules.every((r) => r.test(form.password))) errs.password = 'Password does not meet all the requirements below';
  if (!form.confirm) errs.confirm = 'Re-enter your password';
  else if (form.confirm !== form.password) errs.confirm = "Passwords don't match";
  if (!form.terms) errs.terms = 'Accept the terms to create your account';
  return errs;
};
