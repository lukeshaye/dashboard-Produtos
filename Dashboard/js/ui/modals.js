/**
 * @file Gerencia a exibição e o comportamento dos modais da aplicação.
 * @version 3.0 - Sincronizado com main.js, adicionada função de erro e corrigida lógica de exibição.
 */

// A função createCustomInput é importada de outro módulo para criar os seletores.
import { createCustomInput } from '../components/customInputs.js';

/**
 * Alterna a visibilidade de um modal usando a classe 'hidden'.
 * @param {string} modalId - O ID do elemento do modal.
 * @param {boolean} show - `true` para mostrar, `false` para esconder.
 */
function toggleModal(modalId, show) {
    const modal = document.getElementById(modalId);
    if (!modal) {
        console.error(`Modal com ID "${modalId}" não encontrado.`);
        return;
    }
    if (show) {
        modal.classList.remove('hidden');
    } else {
        modal.classList.add('hidden');
    }
}

/**
 * Exibe ou oculta uma mensagem de erro dentro de um modal específico.
 * @param {string} modalId - O ID do modal onde o erro será exibido.
 * @param {string} message - A mensagem de erro. Se vazia, oculta a mensagem.
 * @param {boolean} [hide=false] - Força a ocultação da mensagem.
 */
export function showModalError(modalId, message, hide = false) {
    const modal = document.getElementById(modalId);
    if (!modal) return;

    const errorElement = modal.querySelector('.modal-error-message');
    if (!errorElement) {
        console.warn(`Elemento de erro '.modal-error-message' não encontrado no modal '${modalId}'.`);
        return;
    }

    if (hide || !message) {
        errorElement.textContent = '';
        errorElement.classList.add('hidden');
    } else {
        errorElement.textContent = message;
        errorElement.classList.remove('hidden');
    }
}

/**
 * Abre e popula o modal de edição de agendamento.
 * @param {object} appointment - O objeto com os dados do agendamento.
 * @param {string[]} professionals - Uma lista com os nomes dos profissionais disponíveis.
 */
export function openEditModal(appointment, professionals) {
    const modalId = 'edit-appointment-modal';
    
    // Prepara as opções para o seletor de profissionais.
    const professionalOptions = [
        { value: '', label: 'N/A' },
        ...professionals.map(p => ({ value: p, label: p }))
    ];

    // Utiliza o componente customizado para criar os seletores.
    createCustomInput('select', document.getElementById('edit-appointment-professional-wrapper'), professionalOptions, appointment.professional);
    createCustomInput('date', document.getElementById('edit-appointment-data-wrapper'), null, appointment.data);
    createCustomInput('time', document.getElementById('edit-appointment-hora-wrapper'), null, appointment.hora);

    // Preenche os campos do formulário com os dados do agendamento.
    document.getElementById('edit-appointment-id').value = appointment.id;
    // O campo timestamp não parece ser usado no formulário, mas mantendo por segurança.
    // document.getElementById('edit-appointment-timestamp').value = appointment.timestamp; 
    document.getElementById('edit-appointment-nome').value = appointment.nome;
    document.getElementById('edit-appointment-telefone').value = appointment.telefone;
    document.getElementById('edit-appointment-servico').value = appointment.servico;
    document.getElementById('edit-appointment-preco').value = appointment.preco;

    // Limpa qualquer erro anterior antes de exibir
    showModalError(modalId, '', true);
    toggleModal(modalId, true);
}

/**
 * Abre o modal de confirmação de exclusão.
 * @param {string} itemId - O ID do item a ser excluído.
 * @param {string} tableName - O nome da tabela de onde o item será excluído.
 */
export function openDeleteModal(itemId, tableName) {
    const modalId = 'delete-confirmation-modal'; // ID Padronizado
    document.getElementById('delete-item-id').value = itemId;
    document.getElementById('delete-table-name').value = tableName;
    
    // Restaura o estado do botão para o caso de ter dado erro antes
    const confirmButton = document.getElementById('confirm-delete');
    if(confirmButton) {
        confirmButton.disabled = false;
        confirmButton.textContent = 'Sim, Excluir';
    }

    toggleModal(modalId, true);
}

/**
 * Fecha o modal de edição de agendamento.
 */
export function closeEditModal() {
    toggleModal('edit-appointment-modal', false);
}

/**
 * Fecha o modal de confirmação de exclusão.
 */
export function closeDeleteModal() {
    toggleModal('delete-confirmation-modal', false); // ID Padronizado
}
