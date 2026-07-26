const { db } = require('../config/database');

const customers = [
  ['CLI-DEMO-001', 'Cliente Demonstracao 001', 'Cliente Demo 001', '00.000.000/0001-01', 'cliente001@example.invalid', '(11) 3000-0001', 'Endereco demonstrativo, 100', 'Cidade Demo', 'SP', 150000.00, 'active'],
  ['CLI-DEMO-002', 'Cliente Demonstracao 002', 'Cliente Demo 002', '00.000.000/0001-02', 'cliente002@example.invalid', '(11) 3000-0002', 'Endereco demonstrativo, 200', 'Cidade Demo', 'SP', 125000.00, 'active'],
  ['CLI-DEMO-003', 'Cliente Demonstracao 003', 'Cliente Demo 003', '00.000.000/0001-03', 'cliente003@example.invalid', '(11) 3000-0003', 'Endereco demonstrativo, 300', 'Cidade Demo', 'SP', 250000.00, 'active']
];

const suppliers = [
  ['FOR-DEMO-001', 'Fornecedor Demonstracao 001', '10.000.000/0001-01', 'fornecedor001@example.invalid', '(21) 4000-0001', 'Endereco demonstrativo, 10', 'Cidade Demo', 'RJ', 'Componentes', 'active'],
  ['FOR-DEMO-002', 'Fornecedor Demonstracao 002', '10.000.000/0001-02', 'fornecedor002@example.invalid', '(31) 4000-0002', 'Endereco demonstrativo, 20', 'Cidade Demo', 'MG', 'Logistica', 'active'],
  ['FOR-DEMO-003', 'Fornecedor Demonstracao 003', '10.000.000/0001-03', 'fornecedor003@example.invalid', '(41) 4000-0003', 'Endereco demonstrativo, 30', 'Cidade Demo', 'PR', 'Materiais tecnicos', 'active']
];

const upsertCustomer = db.prepare(`
  INSERT INTO customers (
    code, legal_name, trade_name, document, email, phone, address, city, state, credit_limit, status
  )
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT(code) DO UPDATE SET
    legal_name = excluded.legal_name,
    trade_name = excluded.trade_name,
    document = excluded.document,
    email = excluded.email,
    phone = excluded.phone,
    address = excluded.address,
    city = excluded.city,
    state = excluded.state,
    credit_limit = excluded.credit_limit,
    status = excluded.status,
    updated_at = CURRENT_TIMESTAMP
`);

const upsertSupplier = db.prepare(`
  INSERT INTO suppliers (
    code, legal_name, document, email, phone, address, city, state, product_category, status
  )
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT(code) DO UPDATE SET
    legal_name = excluded.legal_name,
    document = excluded.document,
    email = excluded.email,
    phone = excluded.phone,
    address = excluded.address,
    city = excluded.city,
    state = excluded.state,
    product_category = excluded.product_category,
    status = excluded.status,
    updated_at = CURRENT_TIMESTAMP
`);

db.exec('BEGIN');

try {
  for (const customer of customers) {
    upsertCustomer.run(...customer);
  }

  for (const supplier of suppliers) {
    upsertSupplier.run(...supplier);
  }

  db.exec('COMMIT');
} catch (error) {
  db.exec('ROLLBACK');
  throw error;
}

console.log(JSON.stringify({
  customers: customers.map(([code, legalName]) => ({ code, legalName })),
  suppliers: suppliers.map(([code, legalName]) => ({ code, legalName })),
  users: 'Usuarios administrativos sao criados apenas via variaveis privadas de ambiente.'
}, null, 2));
