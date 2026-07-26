const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DOCUMENT_PATTERN = /^[0-9.\-/]{11,18}$/;
const PHONE_PATTERN = /^[0-9()+\-\s]{8,24}$/;
const CODE_PATTERN = /^[A-Za-z0-9._-]{2,30}$/;
const STATE_PATTERN = /^[A-Za-z]{2}$/;

class ValidationError extends Error {
  constructor(errors) {
    super('Invalid request payload');
    this.name = 'ValidationError';
    this.statusCode = 422;
    this.errors = errors;
  }
}

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function cleanString(value) {
  return typeof value === 'string' ? value.trim() : value;
}

function requireString(source, field, label, options = {}) {
  const value = cleanString(source[field]);
  const min = options.min || 1;
  const max = options.max || 160;
  const errors = [];

  if (typeof value !== 'string' || value.length < min) {
    errors.push(`${label} e obrigatorio`);
  } else if (value.length > max) {
    errors.push(`${label} deve ter no maximo ${max} caracteres`);
  } else if (options.pattern && !options.pattern.test(value)) {
    errors.push(`${label} possui formato invalido`);
  }

  return { value, errors };
}

function optionalString(source, field, label, options = {}) {
  const value = cleanString(source[field]);

  if (value === undefined || value === null || value === '') {
    return { value: null, errors: [] };
  }

  return requireString({ [field]: value }, field, label, {
    min: options.min || 1,
    max: options.max || 160,
    pattern: options.pattern
  });
}

function numberField(source, field, label, options = {}) {
  const value = Number(source[field] ?? options.defaultValue ?? 0);
  const min = options.min ?? 0;
  const integer = Boolean(options.integer);
  const errors = [];

  if (!Number.isFinite(value)) {
    errors.push(`${label} deve ser numerico`);
  } else if (value < min) {
    errors.push(`${label} deve ser maior ou igual a ${min}`);
  } else if (integer && !Number.isInteger(value)) {
    errors.push(`${label} deve ser inteiro`);
  }

  return { value, errors };
}

function enumField(source, field, label, allowed, defaultValue) {
  const value = cleanString(source[field] || defaultValue);

  if (!allowed.includes(value)) {
    return { value, errors: [`${label} deve ser: ${allowed.join(', ')}`] };
  }

  return { value, errors: [] };
}

function collect(...results) {
  const errors = results.flatMap((result) => result.errors);

  if (errors.length > 0) {
    throw new ValidationError(errors);
  }

  return results.map((result) => result.value);
}

function validateLogin(payload) {
  if (!isObject(payload)) {
    throw new ValidationError(['Payload deve ser um objeto JSON']);
  }

  const [email, password] = collect(
    requireString(payload, 'email', 'Email', { max: 160, pattern: EMAIL_PATTERN }),
    requireString(payload, 'password', 'Senha', { min: 8, max: 200 })
  );

  return { email: email.toLowerCase(), password };
}

function validateCustomer(payload) {
  if (!isObject(payload)) {
    throw new ValidationError(['Payload deve ser um objeto JSON']);
  }

  const [
    code,
    legalName,
    tradeName,
    document,
    email,
    phone,
    address,
    city,
    state,
    creditLimit,
    status
  ] = collect(
    requireString(payload, 'code', 'Codigo', { min: 2, max: 30, pattern: CODE_PATTERN }),
    requireString(payload, 'legalName', 'Razao social', { min: 2, max: 160 }),
    optionalString(payload, 'tradeName', 'Nome fantasia', { max: 160 }),
    requireString(payload, 'document', 'Documento', { min: 11, max: 18, pattern: DOCUMENT_PATTERN }),
    optionalString(payload, 'email', 'Email', { max: 160, pattern: EMAIL_PATTERN }),
    optionalString(payload, 'phone', 'Telefone', { max: 24, pattern: PHONE_PATTERN }),
    optionalString(payload, 'address', 'Endereco', { max: 220 }),
    optionalString(payload, 'city', 'Cidade', { max: 80 }),
    optionalString(payload, 'state', 'UF', { max: 2, pattern: STATE_PATTERN }),
    numberField(payload, 'creditLimit', 'Limite de credito', { min: 0 }),
    enumField(payload, 'status', 'Status', ['active', 'inactive'], 'active')
  );

  return { code, legalName, tradeName, document, email, phone, address, city, state, creditLimit, status };
}

function validateSupplier(payload) {
  if (!isObject(payload)) {
    throw new ValidationError(['Payload deve ser um objeto JSON']);
  }

  const [
    code,
    legalName,
    document,
    email,
    phone,
    address,
    city,
    state,
    productCategory,
    status
  ] = collect(
    requireString(payload, 'code', 'Codigo', { min: 2, max: 30, pattern: CODE_PATTERN }),
    requireString(payload, 'legalName', 'Razao social', { min: 2, max: 160 }),
    requireString(payload, 'document', 'Documento', { min: 11, max: 18, pattern: DOCUMENT_PATTERN }),
    optionalString(payload, 'email', 'Email', { max: 160, pattern: EMAIL_PATTERN }),
    optionalString(payload, 'phone', 'Telefone', { max: 24, pattern: PHONE_PATTERN }),
    optionalString(payload, 'address', 'Endereco', { max: 220 }),
    optionalString(payload, 'city', 'Cidade', { max: 80 }),
    optionalString(payload, 'state', 'UF', { max: 2, pattern: STATE_PATTERN }),
    optionalString(payload, 'productCategory', 'Categoria fornecida', { max: 120 }),
    enumField(payload, 'status', 'Status', ['active', 'inactive'], 'active')
  );

  return { code, legalName, document, email, phone, address, city, state, productCategory, status };
}

function validateProduct(payload) {
  if (!isObject(payload)) {
    throw new ValidationError(['Payload deve ser um objeto JSON']);
  }

  const [
    sku,
    name,
    description,
    category,
    unit,
    costPrice,
    salePrice,
    stockQuantity,
    minStock,
    status
  ] = collect(
    requireString(payload, 'sku', 'SKU', { min: 2, max: 30, pattern: CODE_PATTERN }),
    requireString(payload, 'name', 'Nome', { min: 2, max: 160 }),
    optionalString(payload, 'description', 'Descricao', { max: 300 }),
    optionalString(payload, 'category', 'Categoria', { max: 120 }),
    requireString(payload, 'unit', 'Unidade', { min: 1, max: 12 }),
    numberField(payload, 'costPrice', 'Custo', { min: 0 }),
    numberField(payload, 'salePrice', 'Preco de venda', { min: 0 }),
    numberField(payload, 'stockQuantity', 'Estoque', { min: 0, integer: true }),
    numberField(payload, 'minStock', 'Estoque minimo', { min: 0, integer: true }),
    enumField(payload, 'status', 'Status', ['active', 'inactive'], 'active')
  );

  return { sku, name, description, category, unit, costPrice, salePrice, stockQuantity, minStock, status };
}

function validateSalesOrder(payload) {
  if (!isObject(payload)) {
    throw new ValidationError(['Payload deve ser um objeto JSON']);
  }

  const customerId = numberField(payload, 'customerId', 'Cliente', { min: 1, integer: true });
  const notes = optionalString(payload, 'notes', 'Observacoes', { max: 500 });

  if (!Array.isArray(payload.items) || payload.items.length === 0) {
    throw new ValidationError(['Pedido deve conter ao menos um item']);
  }

  if (payload.items.length > 50) {
    throw new ValidationError(['Pedido deve conter no maximo 50 itens']);
  }

  const items = payload.items.map((item, index) => {
    if (!isObject(item)) {
      throw new ValidationError([`Item ${index + 1} deve ser um objeto`]);
    }

    const [productId, quantity] = collect(
      numberField(item, 'productId', `Produto do item ${index + 1}`, { min: 1, integer: true }),
      numberField(item, 'quantity', `Quantidade do item ${index + 1}`, { min: 1, integer: true })
    );

    return { productId, quantity };
  });

  const [validatedCustomerId, validatedNotes] = collect(customerId, notes);

  return { customerId: validatedCustomerId, notes: validatedNotes, items };
}

module.exports = {
  ValidationError,
  validateCustomer,
  validateLogin,
  validateProduct,
  validateSalesOrder,
  validateSupplier
};
