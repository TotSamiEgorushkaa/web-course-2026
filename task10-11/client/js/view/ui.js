import { formatDate, formatMoney } from './format.js';

const ELEMENT_IDS = [
  'themeToggle', 'message', 'summaryIncome', 'summaryExpense', 'summaryBalance',
  'formTitle', 'transactionForm', 'txType', 'txCategory', 'txAmount', 'txDate',
  'txComment', 'txSubmit', 'txCancel', 'txError', 'categoryForm', 'catName',
  'catType', 'catError', 'filterForm', 'filterCategory', 'filterType', 'filterFrom',
  'filterTo', 'filterReset', 'transactionsStatus', 'transactionList'
];

const TYPE_LABELS = Object.freeze({ income: 'доход', expense: 'расход' });

export class UI {
  #doc;
  #els;

  constructor(doc) {
    this.#doc = doc;
    this.#els = {};
    for (const id of ELEMENT_IDS) {
      const element = doc.querySelector(`#${id}`);
      if (!element) throw new Error(`В разметке нет элемента #${id}`);
      this.#els[id] = element;
    }
  }

  bindTransactionSubmit(handler) {
    this.#els.transactionForm.addEventListener('submit', (event) => {
      event.preventDefault();
      handler(this.readTransactionForm());
    });
  }

  bindTransactionCancel(handler) {
    this.#els.txCancel.addEventListener('click', handler);
  }

  bindTransactionTypeChange(handler) {
    this.#els.txType.addEventListener('change', () => handler(this.#els.txType.value));
  }

  bindCategorySubmit(handler) {
    this.#els.categoryForm.addEventListener('submit', (event) => {
      event.preventDefault();
      handler({ name: this.#els.catName.value, type: this.#els.catType.value });
    });
  }

  bindFilterChange(handler) {
    this.#els.filterForm.addEventListener('change', () => handler(this.readFilters()));
  }

  bindFilterReset(handler) {
    this.#els.filterReset.addEventListener('click', handler);
  }

  bindThemeToggle(handler) {
    this.#els.themeToggle.addEventListener('click', handler);
  }

  readTransactionForm() {
    return {
      type: this.#els.txType.value,
      categoryId: this.#els.txCategory.value,
      amount: this.#els.txAmount.value,
      date: this.#els.txDate.value,
      comment: this.#els.txComment.value
    };
  }

  readFilters() {
    return {
      categoryId: this.#els.filterCategory.value,
      type: this.#els.filterType.value,
      from: this.#els.filterFrom.value,
      to: this.#els.filterTo.value
    };
  }

  setFilters(filters) {
    this.#els.filterCategory.value = filters.categoryId;
    this.#els.filterType.value = filters.type;
    this.#els.filterFrom.value = filters.from;
    this.#els.filterTo.value = filters.to;
  }

  setTransactionType(type) {
    this.#els.txType.value = type;
  }

  renderTransactionCategories(categories, selectedId = '') {
    const options = categories.map((category) => ({
      value: String(category.id),
      label: category.name
    }));
    this.#fillSelect(this.#els.txCategory, options, String(selectedId));
  }

  renderFilterCategories(categories, selectedId = '') {
    const options = [
      { value: '', label: 'Все категории' },
      ...categories.map((category) => ({
        value: String(category.id),
        label: `${category.name} (${TYPE_LABELS[category.type]})`
      }))
    ];
    this.#fillSelect(this.#els.filterCategory, options, String(selectedId));
  }

  fillTransactionForm(transaction) {
    this.#els.txType.value = transaction.type;
    this.#els.txAmount.value = String(transaction.amount);
    this.#els.txDate.value = transaction.date;
    this.#els.txComment.value = transaction.comment ?? '';
  }

  resetTransactionForm(date) {
    this.#els.txAmount.value = '';
    this.#els.txComment.value = '';
    this.#els.txDate.value = date;
    this.setEditing(false);
    this.showFormError('transaction', '');
  }

  setEditing(isEditing) {
    this.#els.formTitle.textContent = isEditing ? 'Редактирование операции' : 'Новая операция';
    this.#els.txSubmit.textContent = isEditing ? 'Сохранить' : 'Добавить';
    this.#els.txCancel.hidden = !isEditing;
  }

  clearCategoryForm() {
    this.#els.catName.value = '';
    this.showFormError('category', '');
  }

  renderTransactions(transactions, { onEdit, onDelete }) {
    const items = transactions.map((transaction) => this.#createItem(transaction, onEdit, onDelete));
    this.#els.transactionList.replaceChildren(...items);
  }

  renderSummary({ income, expense, balance }) {
    this.#els.summaryIncome.textContent = formatMoney(income);
    this.#els.summaryExpense.textContent = formatMoney(expense);
    this.#els.summaryBalance.textContent = formatMoney(balance);
    this.#els.summaryBalance.className = `amount ${balance >= 0 ? 'amount--income' : 'amount--expense'}`;
  }

  setStatus(text) {
    this.#els.transactionsStatus.textContent = text;
    this.#els.transactionsStatus.hidden = text === '';
  }

  showMessage(text, kind = 'error') {
    this.#els.message.textContent = text;
    this.#els.message.className = `message message--${kind}`;
    this.#els.message.hidden = false;
  }

  clearMessage() {
    this.#els.message.textContent = '';
    this.#els.message.hidden = true;
  }

  showFormError(form, text) {
    const element = form === 'category' ? this.#els.catError : this.#els.txError;
    element.textContent = text;
    element.hidden = text === '';
  }

  confirmDelete(transaction) {
    return window.confirm(`Удалить операцию «${transaction.category_name}» на сумму ${formatMoney(transaction.amount)}?`);
  }

  preferredTheme() {
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    return prefersDark ? 'dark' : 'light';
  }

  applyTheme(theme) {
    this.#doc.documentElement.dataset.theme = theme;
    this.#els.themeToggle.textContent = theme === 'dark' ? 'Светлая тема' : 'Тёмная тема';
  }

  #fillSelect(select, options, selected) {
    const nodes = options.map((option) => {
      const node = this.#doc.createElement('option');
      node.value = option.value;
      node.textContent = option.label;
      return node;
    });
    select.replaceChildren(...nodes);
    select.value = options.some((option) => option.value === selected)
      ? selected
      : (options[0]?.value ?? '');
  }

  #create(tag, className, text) {
    const element = this.#doc.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  #createButton(className, label, text, handler) {
    const button = this.#create('button', className, text);
    button.type = 'button';
    button.setAttribute('aria-label', label);
    button.setAttribute('title', label);
    button.addEventListener('click', handler);
    return button;
  }

  #createItem(transaction, onEdit, onDelete) {
    const item = this.#create('li', `transaction transaction--${transaction.type}`);

    const main = this.#create('div', 'transaction__main');
    main.append(this.#create('span', 'transaction__category', transaction.category_name));
    if (transaction.comment) {
      main.append(this.#create('span', 'transaction__comment', transaction.comment));
    }
    main.append(this.#create('time', 'transaction__date', formatDate(transaction.date)));

    const sign = transaction.type === 'income' ? '+' : '−';
    const amount = this.#create(
      'strong',
      `transaction__amount amount--${transaction.type}`,
      `${sign}${formatMoney(transaction.amount)}`
    );

    const actions = this.#create('div', 'transaction__actions');
    actions.append(
      this.#createButton('icon-btn', 'Редактировать', '✎', () => onEdit(transaction)),
      this.#createButton('icon-btn icon-btn--danger', 'Удалить', '✕', () => onDelete(transaction))
    );

    item.append(main, amount, actions);
    return item;
  }
}
