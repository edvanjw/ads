document.addEventListener('DOMContentLoaded', function () {
    // --- Lógica de Tema e Menu ---
    const themeToggle = document.getElementById('theme-toggle');
    const themeToggleMobile = document.getElementById('theme-toggle-mobile');
    const body = document.body;

    function toggleTheme() {
        body.classList.toggle('light-theme');
        const isLight = body.classList.contains('light-theme');
        localStorage.setItem('theme', isLight ? 'light' : 'dark');
    }

    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light') {
        body.classList.add('light-theme');
    }

    themeToggle?.addEventListener('click', toggleTheme);
    themeToggleMobile?.addEventListener('click', toggleTheme);

    const mobileMenuButton = document.getElementById('mobile-menu-button');
    const mobileMenu = document.getElementById('mobile-menu');

    mobileMenuButton?.addEventListener('click', function() {
        mobileMenu.classList.toggle('hidden');
    });

    // --- Lógica do Sistema de Sugestões ---
    const searchForm = document.getElementById('search-form');
    const keywordInput = document.getElementById('keyword-input');
    const resultsContainer = document.getElementById('results-container');
    const searchButton = document.getElementById('search-button');
    const searchIcon = document.getElementById('search-icon');
    const loader = document.getElementById('loader');

    let debounceTimer;

    const fetchSuggestions = async (query) => {
        if (query.length < 2) {
            clearResults();
            return;
        }

        showLoading(true);

        try {
            const response = await fetch(`/suggest?q=${encodeURIComponent(query)}`);
            if (!response.ok) {
                throw new Error('A resposta da rede não foi boa.');
            }
            const data = await response.json();
            if (data.error) {
                throw new Error(data.error);
            }
            const suggestions = data.suggestions || [];
            displayResults(suggestions, query);
        } catch (error) {
            console.error('Erro ao buscar sugestões:', error);
            displayError('Não foi possível carregar as sugestões. Tente novamente.');
        } finally {
            showLoading(false);
        }
    };

    const displayResults = (suggestions, query) => {
        clearResults();
        if (suggestions.length === 0) {
            resultsContainer.innerHTML = `<p class="text-center text-gray-400">Nenhuma sugestão encontrada para "${query}".</p>`;
            return;
        }

        const resultsWrapper = document.createElement('div');
        if (suggestions.length > 5) {
            resultsWrapper.className = 'scrollable-results pr-2';
        }

        suggestions.slice(0, 10).forEach(suggestion => {
            const item = document.createElement('div');
            item.className = 'flex items-center justify-between p-4 bg-white/5 rounded-lg mb-3 hover:bg-white/10 transition duration-200 cursor-pointer';
            
            // Texto da sugestão
            const text = document.createElement('span');
            text.className = 'text-gray-200 mr-4'; // Adiciona margem para separar do grupo de ícones
            text.textContent = suggestion;
            item.appendChild(text);

            // Contêiner para os ícones de ação
            const iconsWrapper = document.createElement('div');
            iconsWrapper.className = 'flex items-center space-x-4'; // Controla o espaço entre os ícones

            // Ícone de pesquisa (agora aqui)
            const searchIcon = document.createElement('i');
            searchIcon.className = 'material-icons text-gray-500';
            searchIcon.textContent = 'search';
            searchIcon.title = 'Pesquisar esta sugestão';

            // Ícone de cópia
            const copyIcon = document.createElement('i');
            copyIcon.className = 'material-icons text-gray-400 hover:text-white transition-colors duration-200 cursor-pointer';
            copyIcon.textContent = 'content_copy';
            copyIcon.title = 'Copiar';

            copyIcon.addEventListener('click', (e) => {
                e.stopPropagation(); // Impede que o clique no ícone acione a pesquisa
                navigator.clipboard.writeText(suggestion).then(() => {
                    copyIcon.textContent = 'check';
                    setTimeout(() => { copyIcon.textContent = 'content_copy'; }, 2000);
                });
            });

            // Adiciona os ícones ao seu contêiner
            iconsWrapper.appendChild(searchIcon);
            iconsWrapper.appendChild(copyIcon);

            // Adiciona o contêiner de ícones ao item principal
            item.appendChild(iconsWrapper);

            item.addEventListener('click', () => {
                keywordInput.value = suggestion;
                fetchSuggestions(suggestion);
            });

            resultsWrapper.appendChild(item);
        });

        resultsContainer.appendChild(resultsWrapper);
    };

    const displayError = (message) => {
        clearResults();
        resultsContainer.innerHTML = `<p class="text-center text-red-400">${message}</p>`;
    };

    const clearResults = () => {
        resultsContainer.innerHTML = '';
    };

    const showLoading = (isLoading) => {
        if (isLoading) {
            searchIcon.classList.add('hidden');
            loader.classList.remove('hidden');
            searchButton.disabled = true;
        } else {
            searchIcon.classList.remove('hidden');
            loader.classList.add('hidden');
            searchButton.disabled = false;
        }
    };

    keywordInput.addEventListener('keyup', (e) => {
        clearTimeout(debounceTimer);
        const query = e.target.value.trim();
        debounceTimer = setTimeout(() => {
            fetchSuggestions(query);
        }, 300); 
    });

    searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const query = keywordInput.value.trim();
        if (query) {
            fetchSuggestions(query);
        }
    });
});
