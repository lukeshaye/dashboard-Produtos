/**
 * @file Renderiza o conteúdo da aba "Produtos".
 * Gerencia a exibição, adição, edição e exclusão de produtos.
 */

import { formatCurrency } from '../utils/formatters.js';
import { setButtonLoadingState, restoreButtonState } from '../utils/helpers.js';

// Armazena referências aos elementos do DOM para evitar seleções repetidas.
const SELECTORS = {
    FORM: '#product-form',
    FORM_TITLE: '#product-form-title',
    PRODUCT_ID: '#product-id',
    PRODUCT_NAME: '#product-name',
    PRODUCT_DESC: '#product-description',
    PRODUCT_PRICE: '#product-price',
    PRODUCT_IMAGE_URL: '#product-image-url',
    SUBMIT_BUTTON: '#save-product-button',
    CLEAR_BUTTON: '#clear-form-button',
    PRODUCT_LIST: '#product-list-container',
};

let onSaveCallback = null;
let onDeleteCallback = null;

/**
 * Renderiza a lista de produtos em formato de cartões.
 * @param {Array<object>} products - A lista de produtos a ser exibida.
 */
function renderProductList(products) {
    const container = document.querySelector(SELECTORS.PRODUCT_LIST);
    if (!container) return;

    if (products.length === 0) {
        container.innerHTML = '<p class="text-muted text-center col-span-full">Nenhum produto cadastrado ainda.</p>';
        return;
    }

    container.innerHTML = products.map(product => `
        <div class="bg-interactive/80 rounded-lg overflow-hidden shadow-lg flex flex-col" data-product-id="${product.id}">
            <img src="${product.image_url || 'https://placehold.co/600x400/1F2937/9CA3AF?text=Sem+Imagem'}" 
                 alt="Imagem de ${product.name}" 
                 class="w-full h-48 object-cover"
                 onerror="this.onerror=null;this.src='https://placehold.co/600x400/1F2937/9CA3AF?text=Imagem+Inválida';">
            <div class="p-4 flex flex-col flex-grow">
                <h3 class="text-lg font-bold text-white truncate" title="${product.name}">${product.name}</h3>
                <p class="text-muted text-sm mt-1 flex-grow">${product.description || 'Sem descrição.'}</p>
                <p class="text-primary font-semibold text-xl mt-3">${formatCurrency(product.price)}</p>
            </div>
            <div class="bg-card p-3 flex justify-end gap-2">
                <button class="edit-product-btn text-sm bg-yellow-500/20 hover:bg-yellow-500/40 text-yellow-300 font-semibold py-1.5 px-3 rounded-md transition-all" data-product='${JSON.stringify(product)}'>Editar</button>
                <button class="delete-product-btn text-sm bg-red-500/20 hover:bg-red-500/40 text-red-400 font-semibold py-1.5 px-3 rounded-md transition-all">Excluir</button>
            </div>
        </div>
    `).join('');
}

/**
 * Preenche o formulário com os dados de um produto para edição.
 * @param {object} product - O objeto do produto a ser editado.
 */
function populateFormForEdit(product) {
    const form = document.querySelector(SELECTORS.FORM);
    if (!form) return;

    document.querySelector(SELECTORS.FORM_TITLE).textContent = 'Editar Produto';
    document.querySelector(SELECTORS.SUBMIT_BUTTON).textContent = 'Salvar Alterações';
    form.querySelector(SELECTORS.PRODUCT_ID).value = product.id;
    form.querySelector(SELECTORS.PRODUCT_NAME).value = product.name;
    form.querySelector(SELECTORS.PRODUCT_DESC).value = product.description;
    form.querySelector(SELECTORS.PRODUCT_PRICE).value = product.price;
    form.querySelector(SELECTORS.PRODUCT_IMAGE_URL).value = product.image_url;
    form.querySelector(SELECTORS.PRODUCT_NAME).focus();
}

/**
 * Limpa o formulário, redefinindo-o para o modo de adição.
 */
function clearForm() {
    const form = document.querySelector(SELECTORS.FORM);
    if (!form) return;

    document.querySelector(SELECTORS.FORM_TITLE).textContent = 'Adicionar Novo Produto';
    document.querySelector(SELECTORS.SUBMIT_BUTTON).textContent = 'Adicionar Produto';
    form.reset();
    form.querySelector(SELECTORS.PRODUCT_ID).value = '';
}

/**
 * Configura os event listeners para o formulário e a lista de produtos.
 */
function setupEventListeners() {
    const form = document.querySelector(SELECTORS.FORM);
    const clearButton = document.querySelector(SELECTORS.CLEAR_BUTTON);
    const productList = document.querySelector(SELECTORS.PRODUCT_LIST);

    // Event listener para o formulário (Adicionar/Salvar)
    form?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const button = e.target.querySelector(SELECTORS.SUBMIT_BUTTON);
        const productId = e.target.querySelector(SELECTORS.PRODUCT_ID).value;

        const productData = {
            name: e.target.querySelector(SELECTORS.PRODUCT_NAME).value,
            description: e.target.querySelector(SELECTORS.PRODUCT_DESC).value,
            price: parseFloat(e.target.querySelector(SELECTORS.PRODUCT_PRICE).value) || 0,
            image_url: e.target.querySelector(SELECTORS.PRODUCT_IMAGE_URL).value,
        };

        setButtonLoadingState(button);
        try {
            if (onSaveCallback) {
                await onSaveCallback(productId, productData);
            }
            restoreButtonState(button, true, 'Salvo!');
            clearForm();
        } catch (error) {
            console.error("Erro ao salvar produto:", error);
            restoreButtonState(button, false, 'Erro!');
        }
    });

    // Event listener para o botão de limpar/cancelar
    clearButton?.addEventListener('click', clearForm);

    // Event listener para os botões na lista de produtos (Editar/Excluir)
    productList?.addEventListener('click', (e) => {
        const target = e.target;
        const productCard = target.closest('[data-product-id]');
        if (!productCard) return;

        const productId = productCard.dataset.productId;

        if (target.classList.contains('edit-product-btn')) {
            const productData = JSON.parse(target.dataset.product);
            populateFormForEdit(productData);
        }

        if (target.classList.contains('delete-product-btn')) {
            if (onDeleteCallback) {
                onDeleteCallback(productId, 'products');
            }
        }
    });
}

/**
 * Função principal que renderiza a aba de produtos e inicializa seus componentes.
 * @param {Array<object>} products - A lista de produtos do banco de dados.
 * @param {Function} onSave - A função a ser chamada ao salvar um produto.
 * @param {Function} onDelete - A função a ser chamada ao excluir um produto.
 */
export function populateProductsTab(products = [], onSave, onDelete) {
    const container = document.getElementById('products-tab');
    if (!container) return;

    onSaveCallback = onSave;
    onDeleteCallback = onDelete;

    // Renderiza o HTML da aba apenas uma vez para evitar perca de estado dos inputs.
    if (!container.innerHTML) {
        container.innerHTML = `
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <!-- Coluna do Formulário -->
                <div class="lg:col-span-1">
                    <div class="bg-card p-6 rounded-lg shadow-lg sticky top-8">
                        <h2 id="product-form-title" class="text-2xl font-semibold mb-4 text-primary">Adicionar Novo Produto</h2>
                        <form id="product-form" class="space-y-4">
                            <input type="hidden" id="product-id">
                            <div>
                                <label for="product-name" class="block text-sm font-medium text-muted">Nome do Produto</label>
                                <input type="text" id="product-name" required class="mt-1 bg-interactive border border-main rounded-md p-2 w-full text-white">
                            </div>
                            <div>
                                <label for="product-description" class="block text-sm font-medium text-muted">Descrição</label>
                                <textarea id="product-description" rows="3" class="mt-1 bg-interactive border border-main rounded-md p-2 w-full text-white"></textarea>
                            </div>
                            <div>
                                <label for="product-price" class="block text-sm font-medium text-muted">Preço (R$)</label>
                                <input type="number" id="product-price" step="0.01" required class="mt-1 bg-interactive border border-main rounded-md p-2 w-full text-white">
                            </div>
                            <div>
                                <label for="product-image-url" class="block text-sm font-medium text-muted">URL da Imagem</label>
                                <input type="url" id="product-image-url" class="mt-1 bg-interactive border border-main rounded-md p-2 w-full text-white">
                            </div>
                            <div class="flex gap-4 pt-2">
                                <button type="submit" id="save-product-button" class="w-full bg-success hover:opacity-90 text-white font-bold py-2 px-4 rounded-lg transition-all">Adicionar Produto</button>
                                <button type="button" id="clear-form-button" class="w-full bg-interactive hover:bg-interactive-hover text-white font-bold py-2 px-4 rounded-lg transition-all">Limpar</button>
                            </div>
                        </form>
                    </div>
                </div>

                <!-- Coluna da Lista de Produtos -->
                <div class="lg:col-span-2">
                    <div id="product-list-container" class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <!-- Os cartões de produto serão inseridos aqui pelo JavaScript -->
                    </div>
                </div>
            </div>
        `;
        setupEventListeners();
    }

    // Atualiza a lista de produtos sempre que a função é chamada.
    renderProductList(products);
}
