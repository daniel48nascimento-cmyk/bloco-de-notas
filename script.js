const notesContainer = document.getElementById('notes-container');
const addBtn = document.getElementById('add-btn');
const categoryFilter = document.getElementById('category-filter'); // Novo elemento

const CATEGORIES = ['Geral', 'Trabalho', 'Pessoal', 'Ideias', 'Urgente']; // Lista de categorias

// --- Funções de Armazenamento ---

function getNotes() {
    // A estrutura do objeto será: { id: number, content: string, category: string }
    return JSON.parse(localStorage.getItem('advanced-notes') || '[]');
}

function saveNotes(notes) {
    localStorage.setItem('advanced-notes', JSON.stringify(notes));
    // Após salvar, recarregamos para garantir que a lista de categorias e filtros esteja correta
    updateCategoryFilter(); 
}

// --- Funções de Categoria e Filtro ---

function updateCategoryFilter() {
    // 1. Limpa o filtro atual
    categoryFilter.innerHTML = '';
    
    // 2. Adiciona a opção "Todas"
    categoryFilter.innerHTML = '<option value="Todas">Todas as Categorias</option>';

    // 3. Adiciona as categorias fixas
    CATEGORIES.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat;
        option.textContent = cat;
        categoryFilter.appendChild(option);
    });

    // 4. Garante que o evento de filtro está ativo
    categoryFilter.addEventListener('change', filterNotes);
    
    // Se a página já tem um filtro ativo, o mantém
    if(categoryFilter.dataset.currentFilter) {
        categoryFilter.value = categoryFilter.dataset.currentFilter;
    }
}

function filterNotes() {
    const selectedCategory = categoryFilter.value;
    categoryFilter.dataset.currentFilter = selectedCategory; // Salva o filtro ativo

    const allCards = notesContainer.querySelectorAll('.note-card');
    
    allCards.forEach(card => {
        const cardCategory = card.dataset.category;
        
        if (selectedCategory === 'Todas' || cardCategory === selectedCategory) {
            card.style.display = 'block'; // Mostra a nota
        } else {
            card.style.display = 'none'; // Esconde a nota
        }
    });
}


// --- Funções da Interface ---

function createNoteElement(id, content, category = 'Geral') {
    // 1. Cria o Card Principal (Div)
    const card = document.createElement('div');
    card.classList.add('note-card');
    card.dataset.noteId = id; 
    card.dataset.category = category; // Armazena a categoria no DOM

    // 2. Cria o Seletor de Categoria (Dropdown)
    const categorySelect = document.createElement('select');
    categorySelect.classList.add('category-select');
    
    CATEGORIES.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat;
        option.textContent = cat;
        categorySelect.appendChild(option);
    });
    
    categorySelect.value = category; // Define a categoria atual
    
    // Evento para atualizar a categoria da nota
    categorySelect.addEventListener('change', () => {
        const newCategory = categorySelect.value;
        card.dataset.category = newCategory; // Atualiza no DOM
        updateNote(id, textarea.value, newCategory); // Atualiza e salva no localStorage
        filterNotes(); // Aplica o filtro novamente
    });

    // 3. Cria a Área de Texto
    const textarea = document.createElement('textarea');
    textarea.classList.add('note-textarea');
    textarea.value = content;
    textarea.placeholder = 'Digite sua nota aqui...';

    // 4. Cria o Botão de Excluir
    const deleteBtn = document.createElement('button');
    deleteBtn.classList.add('delete-btn');
    deleteBtn.textContent = '×'; 
    deleteBtn.title = 'Excluir Nota';

    // Evento de Exclusão
    deleteBtn.addEventListener('click', () => {
        if (confirm('Tem certeza que deseja apagar esta nota?')) {
            deleteNote(card, id);
        }
    });

    // Evento de Salvar (Apenas o conteúdo do texto)
    textarea.addEventListener('input', () => updateNote(id, textarea.value, categorySelect.value));

    // Monta o Card: [Seletor] -> [Texto] -> [Botão de Excluir]
    card.appendChild(categorySelect);
    card.appendChild(textarea);
    card.appendChild(deleteBtn);

    return card;
}

function addNote() {
    const notes = getNotes();
    const newId = new Date().getTime(); 
    const defaultCategory = 'Geral';
    
    const newNoteObject = {
        id: newId,
        content: "",
        category: defaultCategory
    };

    const newNoteElement = createNoteElement(newId, "", defaultCategory);
    
    notesContainer.prepend(newNoteElement); 
    
    notes.unshift(newNoteObject); 
    saveNotes(notes);

    newNoteElement.querySelector('.note-textarea').focus(); 
}

function updateNote(id, newContent, newCategory) {
    const notes = getNotes();
    const targetNote = notes.find(note => note.id === id);

    if (targetNote) {
        targetNote.content = newContent;
        targetNote.category = newCategory; // Salva a nova categoria
        saveNotes(notes);
    }
}

function deleteNote(cardElement, id) {
    notesContainer.removeChild(cardElement);

    const updatedNotes = getNotes().filter(note => note.id !== id);
    saveNotes(updatedNotes);
}

// --- Inicialização ---

function loadNotes() {
    notesContainer.innerHTML = ''; // Limpa antes de carregar
    
    getNotes().forEach(note => {
        const element = createNoteElement(note.id, note.content, note.category);
        notesContainer.appendChild(element);
    });
    
    // Filtra após carregar todas as notas
    filterNotes(); 
}

// Evento para o botão "Nova Nota"
addBtn.addEventListener('click', addNote);

// Chamada inicial para carregar as notas e o filtro
updateCategoryFilter();
loadNotes();