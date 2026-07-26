const state = {
  token: localStorage.getItem('erp_token'),
  user: null,
  currentView: 'dashboard',
  records: {
    customers: [],
    suppliers: [],
    products: [],
    orders: []
  },
  editing: {
    customers: null,
    suppliers: null,
    products: null
  }
};

const entityConfig = {
  customers: {
    title: 'Cliente',
    endpoint: '/api/customers',
    formId: 'customers-form',
    tableId: 'customers-table',
    searchId: 'customers-search',
    fields: [
      { name: 'code', label: 'Codigo', type: 'text', required: true, maxLength: 30 },
      { name: 'legalName', label: 'Razao social', type: 'text', required: true, maxLength: 160 },
      { name: 'tradeName', label: 'Nome fantasia', type: 'text', maxLength: 160 },
      { name: 'document', label: 'Documento', type: 'text', required: true, maxLength: 18 },
      { name: 'email', label: 'Email', type: 'email', maxLength: 160 },
      { name: 'phone', label: 'Telefone', type: 'text', maxLength: 24 },
      { name: 'address', label: 'Endereco', type: 'text', maxLength: 220, full: true },
      { name: 'city', label: 'Cidade', type: 'text', maxLength: 80 },
      { name: 'state', label: 'UF', type: 'text', maxLength: 2 },
      { name: 'creditLimit', label: 'Limite de credito', type: 'number', min: 0, step: '0.01' },
      { name: 'status', label: 'Status', type: 'select', options: [['active', 'Ativo'], ['inactive', 'Inativo']] }
    ],
    toForm: (row) => ({
      code: row.code,
      legalName: row.legal_name,
      tradeName: row.trade_name,
      document: row.document,
      email: row.email,
      phone: row.phone,
      address: row.address,
      city: row.city,
      state: row.state,
      creditLimit: row.credit_limit,
      status: row.status
    }),
    table: (row) => [row.code, row.legal_name, row.document, statusPill(row.status)]
  },
  suppliers: {
    title: 'Fornecedor',
    endpoint: '/api/suppliers',
    formId: 'suppliers-form',
    tableId: 'suppliers-table',
    searchId: 'suppliers-search',
    fields: [
      { name: 'code', label: 'Codigo', type: 'text', required: true, maxLength: 30 },
      { name: 'legalName', label: 'Razao social', type: 'text', required: true, maxLength: 160 },
      { name: 'document', label: 'Documento', type: 'text', required: true, maxLength: 18 },
      { name: 'email', label: 'Email', type: 'email', maxLength: 160 },
      { name: 'phone', label: 'Telefone', type: 'text', maxLength: 24 },
      { name: 'address', label: 'Endereco', type: 'text', maxLength: 220, full: true },
      { name: 'city', label: 'Cidade', type: 'text', maxLength: 80 },
      { name: 'state', label: 'UF', type: 'text', maxLength: 2 },
      { name: 'productCategory', label: 'Categoria fornecida', type: 'text', maxLength: 120 },
      { name: 'status', label: 'Status', type: 'select', options: [['active', 'Ativo'], ['inactive', 'Inativo']] }
    ],
    toForm: (row) => ({
      code: row.code,
      legalName: row.legal_name,
      document: row.document,
      email: row.email,
      phone: row.phone,
      address: row.address,
      city: row.city,
      state: row.state,
      productCategory: row.product_category,
      status: row.status
    }),
    table: (row) => [row.code, row.legal_name, row.document, row.product_category || '-']
  },
  products: {
    title: 'Produto',
    endpoint: '/api/products',
    formId: 'products-form',
    tableId: 'products-table',
    searchId: 'products-search',
    fields: [
      { name: 'sku', label: 'SKU', type: 'text', required: true, maxLength: 30 },
      { name: 'name', label: 'Nome', type: 'text', required: true, maxLength: 160 },
      { name: 'description', label: 'Descricao', type: 'textarea', maxLength: 300, full: true },
      { name: 'category', label: 'Categoria', type: 'text', maxLength: 120 },
      { name: 'unit', label: 'Unidade', type: 'text', required: true, maxLength: 12, defaultValue: 'UN' },
      { name: 'costPrice', label: 'Custo', type: 'number', min: 0, step: '0.01' },
      { name: 'salePrice', label: 'Preco de venda', type: 'number', min: 0, step: '0.01', required: true },
      { name: 'stockQuantity', label: 'Estoque', type: 'number', min: 0, step: '1' },
      { name: 'minStock', label: 'Estoque minimo', type: 'number', min: 0, step: '1' },
      { name: 'status', label: 'Status', type: 'select', options: [['active', 'Ativo'], ['inactive', 'Inativo']] }
    ],
    toForm: (row) => ({
      sku: row.sku,
      name: row.name,
      description: row.description,
      category: row.category,
      unit: row.unit,
      costPrice: row.cost_price,
      salePrice: row.sale_price,
      stockQuantity: row.stock_quantity,
      minStock: row.min_stock,
      status: row.status
    }),
    table: (row) => [row.sku, row.name, money(row.sale_price), `${row.stock_quantity} ${row.unit}`]
  }
};

document.addEventListener('DOMContentLoaded', () => {
  bindLogin();
  bindNavigation();
  bindToolbarActions();
  bindOrderForm();

  for (const entity of Object.keys(entityConfig)) {
    renderEntityForm(entity);
  }

  if (state.token) {
    bootstrap();
  }
});

function bindLogin() {
  document.getElementById('login-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    setText('login-error', '');

    try {
      const result = await api('/api/auth/login', {
        method: 'POST',
        body: {
          email: document.getElementById('login-email').value,
          password: document.getElementById('login-password').value
        },
        auth: false
      });

      state.token = result.token;
      state.user = result.user;
      localStorage.setItem('erp_token', state.token);
      showApp();
      await loadAll();
    } catch (error) {
      setText('login-error', error.message);
    }
  });

  document.getElementById('logout-button').addEventListener('click', () => {
    localStorage.removeItem('erp_token');
    state.token = null;
    state.user = null;
    document.getElementById('app-view').classList.add('hidden');
    document.getElementById('login-view').classList.remove('hidden');
  });
}

function bindNavigation() {
  document.querySelectorAll('.nav-item').forEach((button) => {
    button.addEventListener('click', async () => {
      state.currentView = button.dataset.view;
      document.querySelectorAll('.nav-item').forEach((item) => item.classList.toggle('active', item === button));
      document.querySelectorAll('.view-section').forEach((section) => section.classList.add('hidden'));
      document.getElementById(`${state.currentView}-section`).classList.remove('hidden');

      if (state.currentView === 'orders') {
        await loadOrderDependencies();
      }
    });
  });

  document.getElementById('refresh-dashboard').addEventListener('click', loadDashboard);
}

function bindToolbarActions() {
  document.addEventListener('click', async (event) => {
    const action = event.target.dataset.action;

    if (!action) {
      return;
    }

    if (action.startsWith('reload-')) {
      await loadEntity(action.replace('reload-', ''));
    }

    if (action.startsWith('new-')) {
      resetEntityForm(action.replace('new-', ''));
    }
  });
}

function bindOrderForm() {
  document.getElementById('reload-orders').addEventListener('click', loadOrders);
  document.getElementById('add-order-item').addEventListener('click', () => addOrderItemRow());
  document.getElementById('orders-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    setText('orders-error', '');

    const items = [...document.querySelectorAll('.order-item-row')].map((row) => ({
      productId: Number(row.querySelector('[data-order-field="productId"]').value),
      quantity: Number(row.querySelector('[data-order-field="quantity"]').value)
    }));

    try {
      await api('/api/sales-orders', {
        method: 'POST',
        body: {
          customerId: Number(document.getElementById('order-customer').value),
          notes: document.getElementById('order-notes').value,
          items
        }
      });
      toast('Pedido confirmado');
      document.getElementById('order-notes').value = '';
      await loadAll();
      await loadOrderDependencies();
    } catch (error) {
      setText('orders-error', error.message);
    }
  });
}

async function bootstrap() {
  try {
    const result = await api('/api/auth/me');
    state.user = result.user;
    showApp();
    await loadAll();
  } catch (_error) {
    localStorage.removeItem('erp_token');
    state.token = null;
  }
}

function showApp() {
  document.getElementById('login-view').classList.add('hidden');
  document.getElementById('app-view').classList.remove('hidden');
  setText('user-label', state.user ? state.user.name : '');
}

async function loadAll() {
  await Promise.all([
    loadDashboard(),
    loadEntity('customers'),
    loadEntity('suppliers'),
    loadEntity('products'),
    loadOrders()
  ]);
}

async function loadDashboard() {
  const result = await api('/api/dashboard');
  const metrics = [
    ['Clientes ativos', result.data.customers],
    ['Fornecedores ativos', result.data.suppliers],
    ['Produtos ativos', result.data.products],
    ['Estoque baixo', result.data.lowStock, 'warning'],
    ['Pedidos', result.data.orders],
    ['Receita confirmada', money(result.data.revenue)]
  ];
  const grid = document.getElementById('metrics-grid');

  grid.replaceChildren(...metrics.map(([label, value, tone]) => {
    const card = element('article', `metric-card ${tone || ''}`);
    card.append(element('span', '', label), element('strong', '', String(value)));
    return card;
  }));

  renderStockAlerts();
}

async function loadEntity(entity) {
  const config = entityConfig[entity];
  const search = encodeURIComponent(document.getElementById(config.searchId)?.value || '');
  const result = await api(`${config.endpoint}?search=${search}`);

  state.records[entity] = result.data;
  renderEntityTable(entity);
  renderStockAlerts();
}

async function loadOrders() {
  const result = await api('/api/sales-orders');

  state.records.orders = result.data;
  renderOrdersTable();
}

async function loadOrderDependencies() {
  await Promise.all([loadEntity('customers'), loadEntity('products'), loadOrders()]);
  renderOrderSelectors();
}

function renderEntityForm(entity) {
  const config = entityConfig[entity];
  const form = document.getElementById(config.formId);
  const title = element('h3', '', `Novo ${config.title.toLowerCase()}`);
  const grid = element('div', 'form-grid');

  for (const field of config.fields) {
    grid.append(createField(field));
  }

  const actions = element('div', 'row-actions full-field');
  const saveButton = element('button', 'primary-button', 'Salvar');
  saveButton.type = 'submit';
  const clearButton = element('button', 'ghost-button', 'Limpar');
  clearButton.type = 'button';
  clearButton.addEventListener('click', () => resetEntityForm(entity));
  actions.append(saveButton, clearButton);

  const error = element('p', 'form-error');
  error.id = `${entity}-error`;
  error.setAttribute('role', 'alert');

  form.replaceChildren(title, grid, actions, error);
  form.addEventListener('submit', (event) => submitEntityForm(event, entity));
}

function createField(field) {
  const label = element('label', field.full ? 'full-field' : '');
  label.append(document.createTextNode(field.label));

  let control;

  if (field.type === 'select') {
    control = document.createElement('select');
    for (const [value, text] of field.options) {
      control.append(new Option(text, value));
    }
  } else if (field.type === 'textarea') {
    control = document.createElement('textarea');
    control.rows = 3;
  } else {
    control = document.createElement('input');
    control.type = field.type;
  }

  control.name = field.name;
  control.id = `${field.name}-${Math.random().toString(36).slice(2)}`;

  if (field.required) {
    control.required = true;
  }

  if (field.maxLength) {
    control.maxLength = field.maxLength;
  }

  if (field.min !== undefined) {
    control.min = field.min;
  }

  if (field.step) {
    control.step = field.step;
  }

  if (field.defaultValue !== undefined) {
    control.value = field.defaultValue;
  }

  label.append(control);
  return label;
}

async function submitEntityForm(event, entity) {
  event.preventDefault();
  const config = entityConfig[entity];
  const errorId = `${entity}-error`;
  const form = event.currentTarget;
  const payload = Object.fromEntries(new FormData(form).entries());

  for (const field of config.fields.filter((item) => item.type === 'number')) {
    payload[field.name] = payload[field.name] === '' ? 0 : Number(payload[field.name]);
  }

  const editingId = state.editing[entity];
  const url = editingId ? `${config.endpoint}/${editingId}` : config.endpoint;

  setText(errorId, '');

  try {
    await api(url, {
      method: editingId ? 'PUT' : 'POST',
      body: payload
    });
    toast(`${config.title} salvo`);
    resetEntityForm(entity);
    await loadEntity(entity);
    await loadDashboard();
  } catch (error) {
    setText(errorId, error.message);
  }
}

function resetEntityForm(entity) {
  const config = entityConfig[entity];
  const form = document.getElementById(config.formId);

  state.editing[entity] = null;
  form.reset();
  setText(`${entity}-error`, '');
  form.querySelector('h3').textContent = `Novo ${config.title.toLowerCase()}`;

  for (const field of config.fields) {
    if (field.defaultValue !== undefined) {
      form.elements[field.name].value = field.defaultValue;
    }
  }
}

function editEntity(entity, row) {
  const config = entityConfig[entity];
  const values = config.toForm(row);
  const form = document.getElementById(config.formId);

  state.editing[entity] = row.id;
  form.querySelector('h3').textContent = `Editar ${config.title.toLowerCase()}`;

  for (const [name, value] of Object.entries(values)) {
    if (form.elements[name]) {
      form.elements[name].value = value ?? '';
    }
  }
}

async function deleteEntity(entity, id) {
  const config = entityConfig[entity];

  await api(`${config.endpoint}/${id}`, { method: 'DELETE' });
  toast(`${config.title} removido`);
  await loadEntity(entity);
  await loadDashboard();
}

function renderEntityTable(entity) {
  const config = entityConfig[entity];
  const tbody = document.getElementById(config.tableId);
  const rows = state.records[entity].map((row) => {
    const tr = document.createElement('tr');

    for (const value of config.table(row)) {
      const td = document.createElement('td');
      if (value instanceof Node) {
        td.append(value);
      } else {
        td.textContent = value ?? '-';
      }
      tr.append(td);
    }

    const actions = element('td');
    const actionBox = element('div', 'row-actions');
    const editButton = element('button', 'ghost-button', 'Editar');
    const deleteButton = element('button', 'danger-button', 'Excluir');

    editButton.type = 'button';
    deleteButton.type = 'button';
    editButton.addEventListener('click', () => editEntity(entity, row));
    deleteButton.addEventListener('click', () => deleteEntity(entity, row.id));
    actionBox.append(editButton, deleteButton);
    actions.append(actionBox);
    tr.append(actions);
    return tr;
  });

  tbody.replaceChildren(...rows);
}

function renderOrdersTable() {
  const tbody = document.getElementById('orders-table');
  const rows = state.records.orders.map((order) => {
    const tr = document.createElement('tr');

    [order.order_number, order.customer_name, statusPill(order.status), money(order.total_amount)].forEach((value) => {
      const td = document.createElement('td');
      if (value instanceof Node) {
        td.append(value);
      } else {
        td.textContent = value ?? '-';
      }
      tr.append(td);
    });

    return tr;
  });

  tbody.replaceChildren(...rows);
}

function renderOrderSelectors() {
  const customerSelect = document.getElementById('order-customer');
  const activeCustomers = state.records.customers.filter((customer) => customer.status === 'active');

  customerSelect.replaceChildren(...activeCustomers.map((customer) => new Option(customer.legal_name, customer.id)));

  if (document.querySelectorAll('.order-item-row').length === 0) {
    addOrderItemRow();
  } else {
    document.querySelectorAll('.order-item-row select').forEach((select) => populateProductSelect(select));
  }
}

function addOrderItemRow() {
  const row = element('div', 'order-item-row');
  const productLabel = element('label');
  productLabel.append(document.createTextNode('Produto'));
  const productSelect = document.createElement('select');
  productSelect.required = true;
  productSelect.dataset.orderField = 'productId';
  populateProductSelect(productSelect);
  productLabel.append(productSelect);

  const quantityLabel = element('label');
  quantityLabel.append(document.createTextNode('Qtd'));
  const quantityInput = document.createElement('input');
  quantityInput.type = 'number';
  quantityInput.min = '1';
  quantityInput.step = '1';
  quantityInput.value = '1';
  quantityInput.required = true;
  quantityInput.dataset.orderField = 'quantity';
  quantityLabel.append(quantityInput);

  const removeButton = element('button', 'ghost-button', 'X');
  removeButton.type = 'button';
  removeButton.title = 'Remover item';
  removeButton.addEventListener('click', () => {
    if (document.querySelectorAll('.order-item-row').length > 1) {
      row.remove();
    }
  });

  row.append(productLabel, quantityLabel, removeButton);
  document.getElementById('order-items').append(row);
}

function populateProductSelect(select) {
  const activeProducts = state.records.products.filter((product) => product.status === 'active');

  select.replaceChildren(...activeProducts.map((product) => {
    const label = `${product.sku} - ${product.name} (${product.stock_quantity} ${product.unit})`;
    return new Option(label, product.id);
  }));
}

function renderStockAlerts() {
  const container = document.getElementById('stock-alerts');

  if (!container) {
    return;
  }

  const alerts = state.records.products
    .filter((product) => product.status === 'active' && product.stock_quantity <= product.min_stock)
    .slice(0, 8);

  if (alerts.length === 0) {
    container.replaceChildren(element('p', '', 'Nenhum produto abaixo do estoque minimo.'));
    return;
  }

  container.replaceChildren(...alerts.map((product) => {
    const item = element('div', 'compact-item');
    item.append(
      element('strong', '', `${product.sku} - ${product.name}`),
      element('span', '', `${product.stock_quantity}/${product.min_stock}`)
    );
    return item;
  }));
}

async function api(url, options = {}) {
  const headers = {
    Accept: 'application/json'
  };

  if (options.body) {
    headers['Content-Type'] = 'application/json';
  }

  if (options.auth !== false && state.token) {
    headers.Authorization = `Bearer ${state.token}`;
  }

  const response = await fetch(url, {
    method: options.method || 'GET',
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined
  });

  const data = response.status === 204 ? null : await response.json();

  if (!response.ok) {
    const details = data && Array.isArray(data.details) ? `: ${data.details.join('; ')}` : '';
    throw new Error(`${data?.error || 'Erro na requisicao'}${details}`);
  }

  return data;
}

function statusPill(status) {
  const labels = {
    active: 'Ativo',
    inactive: 'Inativo',
    draft: 'Rascunho',
    confirmed: 'Confirmado',
    cancelled: 'Cancelado'
  };
  const span = element('span', `status-pill ${status}`, labels[status] || status);

  return span;
}

function money(value) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(Number(value || 0));
}

function setText(id, value) {
  const target = document.getElementById(id);

  if (target) {
    target.textContent = value;
  }
}

function element(tagName, className = '', text = '') {
  const node = document.createElement(tagName);

  if (className) {
    node.className = className;
  }

  if (text) {
    node.textContent = text;
  }

  return node;
}

function toast(message) {
  const target = document.getElementById('toast');

  target.textContent = message;
  target.classList.remove('hidden');
  window.clearTimeout(toast.timeout);
  toast.timeout = window.setTimeout(() => target.classList.add('hidden'), 2800);
}
