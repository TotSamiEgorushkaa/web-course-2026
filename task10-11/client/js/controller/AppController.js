import { EMPTY_FILTERS } from '../model/settings.js';
import { calculateSummary } from '../model/summary.js';
import { todayIso } from '../model/dates.js';
import {
  validateCategoryForm,
  validateFilterRange,
  validateTransactionForm
} from '../model/validation.js';

export class AppController {
  #api;
  #settings;
  #ui;
  #categories = [];
  #transactions = [];
  #filters = { ...EMPTY_FILTERS };
  #editingId = null;
  #theme = 'light';
  #loadSequence = 0;

  constructor({ api, settings, ui }) {
    this.#api = api;
    this.#settings = settings;
    this.#ui = ui;
  }

  async init() {
    this.#theme = this.#settings.loadTheme() ?? this.#ui.preferredTheme();
    this.#ui.applyTheme(this.#theme);
    this.#ui.resetTransactionForm(todayIso());
    this.#bindEvents();

    this.#filters = this.#settings.loadFilters();
    await this.#loadCategories();
    this.#ui.setFilters(this.#filters);
    this.#filters = this.#ui.readFilters();
    await this.#loadTransactions();
  }

  #bindEvents() {
    const ui = this.#ui;
    ui.bindTransactionSubmit((values) => this.#handleTransactionSubmit(values));
    ui.bindTransactionCancel(() => this.#cancelEditing());
    ui.bindTransactionTypeChange((type) => this.#showCategoriesForType(type));
    ui.bindCategorySubmit((values) => this.#handleCategorySubmit(values));
    ui.bindFilterChange((filters) => this.#handleFilterChange(filters));
    ui.bindFilterReset(() => this.#handleFilterReset());
    ui.bindThemeToggle(() => this.#toggleTheme());
  }

  async #loadCategories() {
    try {
      this.#categories = await this.#api.getCategories();
    } catch (error) {
      this.#ui.showMessage(error.message);
      return;
    }

    const known = this.#categories.some((category) => String(category.id) === this.#filters.categoryId);
    if (!known) this.#filters = { ...this.#filters, categoryId: '' };

    this.#ui.renderFilterCategories(this.#categories, this.#filters.categoryId);
    this.#showCategoriesForType(this.#ui.readTransactionForm().type);
  }

  #showCategoriesForType(type, selectedId = '') {
    const categories = this.#categories.filter((category) => category.type === type);
    this.#ui.renderTransactionCategories(categories, selectedId);
  }

  async #loadTransactions() {
    const sequence = ++this.#loadSequence;
    this.#ui.setStatus('Загрузка…');

    let transactions;
    try {
      transactions = await this.#api.listTransactions(this.#filters);
    } catch (error) {
      if (sequence !== this.#loadSequence) return;
      this.#transactions = [];
      this.#render();
      this.#ui.setStatus('Не удалось загрузить операции');
      this.#ui.showMessage(error.message);
      return;
    }

    if (sequence !== this.#loadSequence) return;
    this.#transactions = transactions;
    this.#render();
    this.#ui.setStatus(transactions.length === 0 ? 'Операций не найдено' : '');
  }

  #render() {
    this.#ui.renderTransactions(this.#transactions, {
      onEdit: (transaction) => this.#startEditing(transaction),
      onDelete: (transaction) => this.#handleDelete(transaction)
    });
    this.#ui.renderSummary(calculateSummary(this.#transactions));
  }

  async #handleTransactionSubmit(values) {
    this.#ui.clearMessage();

    const { value, error } = validateTransactionForm(values);
    if (error) {
      this.#ui.showFormError('transaction', error);
      return;
    }
    this.#ui.showFormError('transaction', '');

    const isEditing = this.#editingId !== null;
    try {
      if (isEditing) {
        await this.#api.updateTransaction(this.#editingId, value);
      } else {
        await this.#api.createTransaction(value);
      }
    } catch (err) {
      this.#ui.showMessage(err.message);
      if (err.status === 404) {
        this.#cancelEditing();
        await this.#loadTransactions();
      }
      return;
    }

    this.#editingId = null;
    this.#ui.resetTransactionForm(todayIso());
    this.#ui.showMessage(isEditing ? 'Операция обновлена' : 'Операция добавлена', 'success');
    await this.#loadTransactions();
  }

  #startEditing(transaction) {
    this.#editingId = transaction.id;
    this.#ui.clearMessage();
    this.#ui.showFormError('transaction', '');
    this.#ui.fillTransactionForm(transaction);
    this.#showCategoriesForType(transaction.type, transaction.category_id);
    this.#ui.setEditing(true);
  }

  #cancelEditing() {
    this.#editingId = null;
    this.#ui.resetTransactionForm(todayIso());
    this.#showCategoriesForType(this.#ui.readTransactionForm().type);
  }

  async #handleDelete(transaction) {
    if (!this.#ui.confirmDelete(transaction)) return;
    this.#ui.clearMessage();

    try {
      await this.#api.deleteTransaction(transaction.id);
    } catch (error) {
      this.#ui.showMessage(error.message);
      if (error.status === 404) await this.#loadTransactions();
      return;
    }

    if (this.#editingId === transaction.id) this.#cancelEditing();
    this.#ui.showMessage('Операция удалена', 'success');
    await this.#loadTransactions();
  }

  async #handleCategorySubmit(values) {
    this.#ui.clearMessage();

    const { value, error } = validateCategoryForm(values);
    if (error) {
      this.#ui.showFormError('category', error);
      return;
    }
    this.#ui.showFormError('category', '');

    let created;
    try {
      created = await this.#api.createCategory(value);
    } catch (err) {
      this.#ui.showMessage(err.message);
      return;
    }

    await this.#loadCategories();
    this.#ui.setTransactionType(created.type);
    this.#showCategoriesForType(created.type, created.id);
    this.#ui.clearCategoryForm();
    this.#ui.showMessage(`Категория «${created.name}» создана`, 'success');
  }

  async #handleFilterChange(filters) {
    const { error } = validateFilterRange(filters);
    if (error) {
      this.#ui.showMessage(error);
      return;
    }

    this.#ui.clearMessage();
    this.#filters = filters;
    this.#settings.saveFilters(filters);
    await this.#loadTransactions();
  }

  async #handleFilterReset() {
    this.#ui.clearMessage();
    this.#filters = { ...EMPTY_FILTERS };
    this.#ui.setFilters(this.#filters);
    this.#settings.saveFilters(this.#filters);
    await this.#loadTransactions();
  }

  #toggleTheme() {
    this.#theme = this.#theme === 'dark' ? 'light' : 'dark';
    this.#ui.applyTheme(this.#theme);
    this.#settings.saveTheme(this.#theme);
  }
}
