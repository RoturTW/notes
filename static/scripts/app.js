document.addEventListener('DOMContentLoaded', () => {
    const noteList = document.getElementById('note-list');
    const newNoteBtn = document.getElementById('new-note-btn');
    const editModal = document.getElementById('edit-modal');
    const editNoteTitleInput = document.getElementById('edit-note-title');
    const editNoteContentInput = document.getElementById('edit-note-content');
    const updateNoteBtn = document.getElementById('update-note-btn');
    const closeModalBtn = document.getElementById('close-modal-btn');
    const charCount = document.getElementById('char-count');

    const searchInput = document.getElementById('search-input');
    const filterToggleBtn = document.getElementById('filter-toggle-btn');
    const filterPanel = document.getElementById('filter-panel');
    const filterTags = document.getElementById('filter-tags');
    const clearAllFiltersBtn = document.getElementById('clear-all-filters-btn');
    const noTagsFound = document.getElementById('no-tags-found');
    const floatingControls = document.getElementById('floating-controls');

    let activeFilters = new Set();
    let allTagsWithCounts = new Map();
    let isFilterPanelOpen = false;

    const userMenu = document.getElementById('user-menu');
    const usernameEl = document.getElementById('username');
    const avatarEl = document.getElementById('avatar');
    const logoutBtn = document.getElementById('logout-btn');

    const editTagsCapsuleToggle = document.getElementById('edit-tags-capsule-toggle');
    const editTagsCapsuleMenu = document.getElementById('edit-tags-capsule-menu');
    const editTagsCapsuleCount = document.querySelector('#edit-tags-capsule-toggle .tags-capsule-count');
    const editCurrentTagsList = document.getElementById('edit-current-tags');
    const editAllTagsList = document.getElementById('edit-all-tags');
    const editAddTagInput = document.getElementById('edit-add-tag-input');
    const editAddTagBtn = document.getElementById('edit-add-tag-btn');

    let editCurrentTags = [];
    let allAvailableTags = new Set();

    const presetTags = ['personal', 'work', 'ideas', 'todo', 'important', 'project'];

    function getTagColor(tagName) {
        const presetColors = {
            'personal': '#8ab4f8',
            'work': '#81c995',
            'ideas': '#f28b82',
            'todo': '#fbbc04',
            'important': '#ea4335',
            'project': '#9333ea'
        };

        if (presetColors[tagName.toLowerCase()]) {
            return presetColors[tagName.toLowerCase()];
        }

        let hash = 0;
        for (let i = 0; i < tagName.length; i++) {
            hash = tagName.charCodeAt(i) + ((hash << 5) - hash);
        }
        const hue = Math.abs(hash) % 360;
        return `hsl(${hue}, 70%, 60%)`;
    }

    function createTagPill(tagName) {
        const pill = document.createElement('div');
        pill.className = 'tag-pill';
        pill.dataset.tag = tagName;
        pill.style.setProperty('--tag-color', getTagColor(tagName));
        pill.textContent = tagName;
        return pill;
    }

    function initializeAllTags(allTagsElement) {
        allTagsElement.innerHTML = '';

        const allTags = [...new Set([...presetTags, ...allAvailableTags])];
        allTags.forEach(tagName => {
            const pill = createTagPill(tagName);
            allTagsElement.appendChild(pill);
        });
    }

    function updateTagCount(countElement, count) {
        countElement.textContent = count;
    }

    function updateCurrentTagsDisplay(currentTagsElement, tagsArray, countElement) {
        if (tagsArray.length === 0) {
            if (!currentTagsElement.querySelector('.empty-tags-message')) {
                currentTagsElement.innerHTML = '<div class="empty-tags-message">No tags selected</div>';
            }
        } else {

            const emptyMessage = currentTagsElement.querySelector('.empty-tags-message');
            if (emptyMessage) {
                emptyMessage.remove();
            }
        }
        updateTagCount(countElement, tagsArray.length);
    }

    function moveTag(pill, fromList, toList, tagsArray, isAdding = true) {
        const tagName = pill.dataset.tag;

        if (isAdding) {
            if (!tagsArray.includes(tagName)) {
                tagsArray.push(tagName);
                toList.appendChild(pill);
            }
        } else {
            const index = tagsArray.indexOf(tagName);
            if (index > -1) {
                tagsArray.splice(index, 1);
                toList.appendChild(pill);
            }
        }
    }

    function setupCapsule(toggle, menu, countElement, currentTagsElement, allTagsElement, addInput, addBtn, tagsArray) {

        initializeAllTags(allTagsElement);

        toggle.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = menu.parentElement.classList.contains('open');

            document.querySelectorAll('.tags-capsule.open').forEach(capsule => {
                capsule.classList.remove('open');
            });

            if (!isOpen) {
                menu.parentElement.classList.add('open');
                addInput.focus();
            }
        });

        document.addEventListener('click', (e) => {
            if (!menu.parentElement.contains(e.target)) {
                menu.parentElement.classList.remove('open');
            }
        });

        currentTagsElement.addEventListener('click', (e) => {
            if (e.target.classList.contains('tag-pill')) {
                e.stopPropagation();
                moveTag(e.target, currentTagsElement, allTagsElement, tagsArray, false);
                updateCurrentTagsDisplay(currentTagsElement, tagsArray, countElement);
            }
        });

        allTagsElement.addEventListener('click', (e) => {
            if (e.target.classList.contains('tag-pill')) {
                e.stopPropagation();
                moveTag(e.target, allTagsElement, currentTagsElement, tagsArray, true);
                updateCurrentTagsDisplay(currentTagsElement, tagsArray, countElement);
            }
        });

        const addNewTag = () => {
            const tagName = addInput.value.trim();
            if (tagName && !tagsArray.includes(tagName)) {

                allAvailableTags.add(tagName);

                let existingPill = allTagsElement.querySelector(`[data-tag="${tagName}"]`);
                if (!existingPill) {
                    existingPill = createTagPill(tagName);
                    allTagsElement.appendChild(existingPill);
                }

                moveTag(existingPill, allTagsElement, currentTagsElement, tagsArray, true);
                updateCurrentTagsDisplay(currentTagsElement, tagsArray, countElement);
                addInput.value = '';
                addInput.focus();
            }
        };

        addBtn.addEventListener('click', addNewTag);
        addInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                addNewTag();
            }
        });
    }

    function setTags(tagsArray, currentTagsElement, allTagsElement, countElement) {

        currentTagsElement.innerHTML = '';

        initializeAllTags(allTagsElement);

        tagsArray.filter(tag => tag && tag.trim() !== '').forEach(tagName => {
            let pill = allTagsElement.querySelector(`[data-tag="${tagName}"]`);
            let pillForCurrentTags;

            if (!pill) {

                pillForCurrentTags = createTagPill(tagName);
            } else {

                pillForCurrentTags = pill;
                pill.remove();
            }
            currentTagsElement.appendChild(pillForCurrentTags);
        });

        updateCurrentTagsDisplay(currentTagsElement, tagsArray, countElement);
    }

    const getUsername = () => {
        const cookies = document.cookie.split(';');
        for (let cookie of cookies) {
            const [name, value] = cookie.trim().split('=');
            if (name === 'username' && value) {
                return decodeURIComponent(value);
            }
        }
        return '';
    };

    const username = getUsername();
    if (username && usernameEl && avatarEl && userMenu) {
        usernameEl.textContent = username;
        avatarEl.src = `https://avatars.rotur.dev/${username}`;
        userMenu.classList.remove('hidden');

        if (logoutBtn) {
            logoutBtn.style.display = 'none';
        }

        avatarEl.addEventListener('click', () => {
            if (logoutBtn) {
                const isVisible = logoutBtn.style.display !== 'none';
                logoutBtn.style.display = isVisible ? 'none' : 'inline-flex';
            }
        });

        if (logoutBtn) {
            logoutBtn.addEventListener('click', async () => {
                try {
                    const res = await fetch('/api/logout', { method: 'POST' });
                    if (res.ok) {
                        window.location.href = '/auth';
                    }
                } catch (error) {
                    console.error('Logout error:', error);
                }
            });
        }
    }

    let originalTitle = '';

    const api = {
        baseUrl: '/api',
        getToken: () => {
            const cookies = document.cookie.split(';');
            for (let cookie of cookies) {
                const [name, value] = cookie.trim().split('=');
                if (name === 'auth_token' && value) {
                    return decodeURIComponent(value);
                }
            }
            return '';
        },

        async getNoteContent(title) {
            const res = await fetch(`${this.baseUrl}/note?auth=${this.getToken()}&title=${encodeURIComponent(title)}`);
            if (!res.ok) throw new Error(`Failed to fetch content for ${title}`);
            return await res.json();
        },

        async createNote(title, content, tags = []) {
            const validTags = tags.filter(tag => tag && tag.trim() !== '');
            const tagsParam = validTags.length > 0 ? `&tags=${encodeURIComponent(validTags.join(','))}` : '';
            const res = await fetch(`${this.baseUrl}/note?auth=${this.getToken()}&title=${encodeURIComponent(title)}&content=${encodeURIComponent(content)}${tagsParam}`, {
                method: 'POST'
            });
            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.error || 'Failed to create/update note');
            }
            return (await res.json()).ok;
        },

        async deleteNote(title) {
            const res = await fetch(`${this.baseUrl}/note?auth=${this.getToken()}&title=${encodeURIComponent(title)}`, {
                method: 'DELETE'
            });
            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.error || 'Failed to delete note');
            }
            return (await res.json()).ok;
        },

        async renameNote(oldTitle, newTitle) {
            const res = await fetch(`${this.baseUrl}/note?auth=${this.getToken()}&oldTitle=${encodeURIComponent(oldTitle)}&newTitle=${encodeURIComponent(newTitle)}`, {
                method: 'PUT'
            });
            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.error || 'Failed to rename note');
            }
            return (await res.json()).ok;
        },

        async updateTags(title, tags) {
            const validTags = tags.filter(tag => tag && tag.trim() !== '');
            const tagsParam = validTags.length > 0 ? `&tags=${encodeURIComponent(validTags.join(','))}` : '&tags=';
            const res = await fetch(`${this.baseUrl}/tags?auth=${this.getToken()}&title=${encodeURIComponent(title)}${tagsParam}`, {
                method: 'PUT'
            });
            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.error || 'Failed to update tags');
            }
            return (await res.json()).ok;
        },

        async getAllTags() {
            const res = await fetch(`${this.baseUrl}/tags?auth=${this.getToken()}`);
            if (!res.ok) throw new Error('Failed to fetch tags');
            const data = await res.json();

            if (data.tags) {
                data.tags.filter(tag => tag && tag.trim() !== '').forEach(tag => allAvailableTags.add(tag));
            }
            return data.tags || [];
        },

        async filterNotesByTags(tags) {
            const res = await fetch(`${this.baseUrl}/notes/filter?auth=${this.getToken()}&tags=${encodeURIComponent(tags.join(','))}`);
            if (!res.ok) throw new Error('Failed to filter notes');
            return (await res.json()).notes || [];
        }
    };

    if (window.location.pathname === '/' && !api.getToken()) {
        window.location.href = '/auth';
        return;
    }

    const ui = {
        createNoteCard(title, content = null, tags = []) {
            const card = document.createElement('div');
            card.classList.add('note-card');
            card.dataset.title = title;

            const titleEl = document.createElement('div');
            titleEl.classList.add('note-title');
            titleEl.textContent = title;

            const contentEl = document.createElement('div');
            contentEl.classList.add('note-content');
            contentEl.textContent = content || 'Click to load content';

            const tagsEl = document.createElement('div');
            tagsEl.classList.add('note-tags');
            if (tags && tags.length > 0) {
                tags.filter(tag => tag && tag.trim() !== '').forEach(tag => {
                    const tagEl = document.createElement('span');
                    tagEl.classList.add('tag');
                    tagEl.style.setProperty('--tag-color', getTagColor(tag));
                    tagEl.textContent = tag;
                    tagEl.addEventListener('click', (e) => {
                        e.stopPropagation();
                        this.filterByTag(tag);
                    });
                    tagsEl.appendChild(tagEl);
                });
            }

            const actionsEl = document.createElement('div');
            actionsEl.classList.add('note-actions');

            const editBtn = document.createElement('button');
            editBtn.classList.add('action-btn', 'edit-btn');
            editBtn.innerHTML = `<i data-lucide="edit"></i>`;
            editBtn.addEventListener('click', async (e) => {
                e.stopPropagation();
                try {
                    const noteData = await api.getNoteContent(title);
                    modal.show(title, noteData.content, noteData.tags || []);
                } catch (error) {
                    console.error('Error loading note content:', error);
                    modal.show(title, 'Error loading content.', []);
                }
            });

            const deleteBtn = document.createElement('button');
            deleteBtn.classList.add('action-btn', 'delete-btn');
            deleteBtn.innerHTML = `<i data-lucide="trash-2"></i>`;
            deleteBtn.addEventListener('click', async (e) => {
                e.stopPropagation();
                if (confirm(`Delete "${title}"?`)) {
                    try {
                        await api.deleteNote(title);
                        card.style.animation = 'fadeOut 0.3s ease';
                        setTimeout(() => {
                            card.remove();

                            ui.renderFilterTags();
                        }, 300);
                    } catch (error) {
                        console.error('Error deleting note:', error);
                        alert(error.message || 'Failed to delete note.');
                    }
                }
            });

            actionsEl.appendChild(editBtn);
            actionsEl.appendChild(deleteBtn);
            card.appendChild(titleEl);
            card.appendChild(contentEl);
            card.appendChild(tagsEl);
            card.appendChild(actionsEl);

            setTimeout(() => lucide.createIcons(), 0);

            card.addEventListener('click', async () => {
                try {
                    const noteData = await api.getNoteContent(title);
                    modal.show(title, noteData.content, noteData.tags || []);
                } catch (error) {
                    console.error('Error loading note content:', error);
                    modal.show(title, 'Error loading content.', []);
                }
            });

            return card;
        },

        async renderNotes(notes = null) {
            if (!noteList) return;

            if (noteList.children.length > 0 && !noteList.querySelector('.empty-state')) {
                const existingCards = noteList.querySelectorAll('.note-card');
                existingCards.forEach(card => {
                    const title = card.dataset.title;
                    const tagElements = card.querySelectorAll('.note-tags .tag');

                    tagElements.forEach(tagEl => {
                        const tagName = tagEl.textContent;
                        tagEl.style.setProperty('--tag-color', getTagColor(tagName));

                        const newTagEl = tagEl.cloneNode(true);
                        tagEl.replaceWith(newTagEl);

                        newTagEl.addEventListener('click', (e) => {
                            e.stopPropagation();
                            this.filterByTag(tagName);
                        });
                    });

                    const newCard = card.cloneNode(true);
                    card.replaceWith(newCard);

                    newCard.addEventListener('click', async () => {
                        try {
                            const noteData = await api.getNoteContent(title);
                            modal.show(title, noteData.content, noteData.tags || []);
                        } catch (error) {
                            console.error('Error loading note content:', error);
                            modal.show(title, 'Error loading content.', []);
                        }
                    });

                    const deleteBtn = newCard.querySelector('.delete-btn');
                    if (deleteBtn) {
                        deleteBtn.addEventListener('click', async (e) => {
                            e.stopPropagation();
                            if (confirm(`Delete "${title}"?`)) {
                                try {
                                    await api.deleteNote(title);
                                    newCard.style.animation = 'fadeOut 0.3s ease';
                                    setTimeout(() => {
                                        newCard.remove();
                                        ui.renderFilterTags();
                                    }, 300);
                                } catch (error) {
                                    console.error('Error deleting note:', error);
                                    alert(error.message || 'Failed to delete note.');
                                }
                            }
                        });
                    }

                    const editBtn = newCard.querySelector('.edit-btn');
                    if (editBtn) {
                        editBtn.addEventListener('click', async (e) => {
                            e.stopPropagation();
                            try {
                                const noteData = await api.getNoteContent(title);
                                modal.show(title, noteData.content, noteData.tags || []);
                            } catch (error) {
                                console.error('Error loading note content:', error);
                                modal.show(title, 'Error loading content.', []);
                            }
                        });
                    }

                    lucide.createIcons();
                });
                return;
            }
        },

        async renderFilterTags(searchTerm = '') {
            if (!filterTags) return;

            filterTags.innerHTML = '';

            const filteredTags = await api.getAllTags();

            if (filteredTags.length === 0) {
                filterTags.style.display = 'none';
                if (noTagsFound) noTagsFound.style.display = 'block';
                return;
            }

            filterTags.style.display = 'flex';
            if (noTagsFound) noTagsFound.style.display = 'none';

            filteredTags.filter(tag => tag && tag.trim() !== '').forEach(tag => {
                const tagEl = document.createElement('div');
                tagEl.className = 'filter-tag';
                tagEl.dataset.tag = tag;
                tagEl.style.setProperty('--tag-color', getTagColor(tag));

                if (activeFilters.has(tag)) {
                    tagEl.classList.add('active');
                }

                tagEl.innerHTML = `<span>${tag}</span>`;

                tagEl.addEventListener('click', () => this.toggleFilter(tag));
                filterTags.appendChild(tagEl);
            });
        },

        toggleFilter(tag) {
            if (activeFilters.has(tag)) {
                activeFilters.delete(tag);
            } else {
                activeFilters.add(tag);
            }

            this.updateFilterUI();
            this.applyFilters();
        },

        updateFilterUI() {

            if (filterTags) {
                const tagElements = filterTags.querySelectorAll('.filter-tag');
                tagElements.forEach(tagEl => {
                    const tag = tagEl.dataset.tag;
                    if (activeFilters.has(tag)) {
                        tagEl.classList.add('active');
                    } else {
                        tagEl.classList.remove('active');
                    }
                });
            }

            if (clearAllFiltersBtn) {
                clearAllFiltersBtn.style.display = activeFilters.size > 0 ? 'flex' : 'none';
            }

            const searchBars = document.querySelectorAll('.search-bar');
            searchBars.forEach(bar => {
                if (activeFilters.size > 0) {
                    bar.classList.add('has-active-filters');
                } else {
                    bar.classList.remove('has-active-filters');
                }
            });

            if (filterToggleBtn) {
                filterToggleBtn.classList.toggle('active', isFilterPanelOpen);
            }
        },

        toggleFilterPanel() {
            isFilterPanelOpen = !isFilterPanelOpen;

            if (filterPanel) {
                filterPanel.style.display = isFilterPanelOpen ? 'block' : 'none';
            }

            this.updateFilterUI();
        },

        performSearch(searchTerm) {
            if (!noteList) return;

            const allCards = noteList.querySelectorAll('.note-card');
            const term = searchTerm.toLowerCase().trim();

            if (term === '') {

                this.applyFilters();
                return;
            }

            allCards.forEach(card => {
                const title = card.querySelector('.note-title').textContent.toLowerCase();
                const content = card.querySelector('.note-content').textContent.toLowerCase();
                const tagElements = card.querySelectorAll('.note-tags .tag');
                const tags = Array.from(tagElements).map(tagEl => tagEl.textContent.toLowerCase());

                const matchesSearch = title.includes(term) ||
                    content.includes(term) ||
                    tags.some(tag => tag.includes(term));

                let matchesTagFilter = true;
                if (activeFilters.size > 0) {
                    const cardTags = Array.from(tagElements).map(tagEl => tagEl.textContent);
                    matchesTagFilter = Array.from(activeFilters).some(filterTag =>
                        cardTags.includes(filterTag)
                    );
                }

                card.style.display = matchesSearch && matchesTagFilter ? '' : 'none';
            });
        },

        async applyFilters() {
            if (!noteList) return;

            const allCards = noteList.querySelectorAll('.note-card');
            const searchTerm = searchInput ? searchInput.value.toLowerCase().trim() : '';

            allCards.forEach(card => {
                const title = card.querySelector('.note-title').textContent.toLowerCase();
                const content = card.querySelector('.note-content').textContent.toLowerCase();
                const tagElements = card.querySelectorAll('.note-tags .tag');
                const cardTags = Array.from(tagElements).map(tagEl => tagEl.textContent);
                const tags = Array.from(tagElements).map(tagEl => tagEl.textContent.toLowerCase());

                let matchesTagFilter = true;
                if (activeFilters.size > 0) {
                    matchesTagFilter = Array.from(activeFilters).some(filterTag =>
                        cardTags.includes(filterTag)
                    );
                }

                let matchesSearch = true;
                if (searchTerm !== '') {
                    matchesSearch = title.includes(searchTerm) ||
                        content.includes(searchTerm) ||
                        tags.some(tag => tag.includes(searchTerm));
                }

                card.style.display = matchesTagFilter && matchesSearch ? '' : 'none';
            });
        },

        clearAllFilters() {
            activeFilters.clear();
            this.updateFilterUI();
            this.applyFilters();
        },

        filterByTag(tag) {
            if (!filterTags) return;

            if (!activeFilters.has(tag)) {
                activeFilters.add(tag);
            }

            if (!isFilterPanelOpen && filterPanel) {
                isFilterPanelOpen = true;
                filterPanel.style.display = 'block';
            }

            this.updateFilterUI();
            this.applyFilters();
        }
    };

    const modal = {
        showNew() {
            originalTitle = null; 

            editNoteTitleInput.value = '';
            editNoteContentInput.value = '';
            editNoteContentInput.defaultValue = '';

            editCurrentTags.length = 0;
            setTags(editCurrentTags, editCurrentTagsList, editAllTagsList, editTagsCapsuleCount);

            this.updateCharCount();
            editModal.style.display = 'flex';
            setTimeout(() => editNoteTitleInput.focus(), 100);
        },

        show(title, content, tags = []) {
            originalTitle = title;
            editNoteTitleInput.value = title;
            editNoteContentInput.value = content;
            editNoteContentInput.defaultValue = content;

            editCurrentTags.length = 0;
            tags.filter(tag => tag && tag.trim() !== '').forEach(tag => {
                editCurrentTags.push(tag);
                allAvailableTags.add(tag);
            });

            setTags(editCurrentTags, editCurrentTagsList, editAllTagsList, editTagsCapsuleCount);
            this.updateCharCount();
            editModal.style.display = 'flex';
            setTimeout(() => editNoteContentInput.focus(), 100);
        },

        hide() {
            editModal.style.display = 'none';
            editCurrentTags.length = 0; 

            setTags(editCurrentTags, editCurrentTagsList, editAllTagsList, editTagsCapsuleCount);
        },

        updateCharCount() {
            const count = editNoteContentInput.value.length;
            charCount.textContent = `${count} character${count !== 1 ? 's' : ''}`;
        },

        async handleUpdate() {

            const newTags = [...editCurrentTags].filter(tag => tag && tag.trim() !== '');
            const newTitle = editNoteTitleInput.value.trim();
            const newContent = editNoteContentInput.value.trim();

            if (!newTitle) {
                alert('Title cannot be empty.');
                return;
            }

            try {
                if (originalTitle === null) {

                    await api.createNote(newTitle, newContent, newTags);

                    const noteData = await api.getNoteContent(newTitle);
                    const newCard = ui.createNoteCard(newTitle, noteData.content, noteData.tags || []);

                    const emptyState = noteList.querySelector('.empty-state');
                    if (emptyState) emptyState.remove();

                    noteList.prepend(newCard);
                    lucide.createIcons();

                    if (activeFilters.size > 0) {
                        const noteMatchesFilter = Array.from(activeFilters).some(filterTag =>
                            (noteData.tags || []).includes(filterTag)
                        );
                        if (!noteMatchesFilter) {
                            newCard.style.display = 'none';
                        }
                    }
                } else {

                    const titleChanged = newTitle !== originalTitle;
                    const contentChanged = newContent !== editNoteContentInput.defaultValue;

                    if (titleChanged) {
                        await api.renameNote(originalTitle, newTitle);
                    }

                    await api.updateTags(newTitle, newTags);

                    if (contentChanged) {
                        await api.createNote(newTitle, newContent, newTags);
                    }

                    const cardToUpdate = document.querySelector(`.note-card[data-title="${originalTitle}"]`);
                    if (cardToUpdate) {
                        if (titleChanged) {
                            cardToUpdate.dataset.title = newTitle;
                            cardToUpdate.querySelector('.note-title').textContent = newTitle;
                        }

                        cardToUpdate.querySelector('.note-content').textContent = newContent || 'Empty note';

                        const tagsEl = cardToUpdate.querySelector('.note-tags');
                        if (tagsEl) {
                            tagsEl.innerHTML = '';
                            if (newTags && newTags.length > 0) {
                                newTags.forEach(tag => {
                                    const tagEl = document.createElement('span');
                                    tagEl.classList.add('tag');
                                    tagEl.style.setProperty('--tag-color', getTagColor(tag));
                                    tagEl.textContent = tag;
                                    tagEl.addEventListener('click', (e) => {
                                        e.stopPropagation();
                                        ui.filterByTag(tag);
                                    });
                                    tagsEl.appendChild(tagEl);
                                });
                            }
                        } else if (newTags && newTags.length > 0) {

                            const newTagsEl = document.createElement('div');
                            newTagsEl.classList.add('note-tags');
                            newTags.forEach(tag => {
                                const tagEl = document.createElement('span');
                                tagEl.classList.add('tag');
                                tagEl.style.setProperty('--tag-color', getTagColor(tag));
                                tagEl.textContent = tag;
                                tagEl.addEventListener('click', (e) => {
                                    e.stopPropagation();
                                    ui.filterByTag(tag);
                                });
                                newTagsEl.appendChild(tagEl);
                            });

                            const actionsEl = cardToUpdate.querySelector('.note-actions');
                            if (actionsEl) {
                                cardToUpdate.insertBefore(newTagsEl, actionsEl);
                            }
                        }

                        const newCard = cardToUpdate.cloneNode(true);
                        cardToUpdate.replaceWith(newCard);

                        const updatedCard = document.querySelector(`.note-card[data-title="${newTitle}"]`);

                        updatedCard.addEventListener('click', async () => {
                            try {
                                const noteData = await api.getNoteContent(newTitle);
                                modal.show(newTitle, noteData.content, noteData.tags || []);
                            } catch (error) {
                                console.error('Error loading note content:', error);
                                modal.show(newTitle, 'Error loading content.', []);
                            }
                        });

                        const deleteBtn = updatedCard.querySelector('.delete-btn');
                        if (deleteBtn) {
                            deleteBtn.addEventListener('click', async (e) => {
                                e.stopPropagation();
                                if (confirm(`Delete "${newTitle}"?`)) {
                                    try {
                                        await api.deleteNote(newTitle);
                                        updatedCard.style.animation = 'fadeOut 0.3s ease';
                                        setTimeout(() => {
                                            updatedCard.remove();
                                            ui.renderFilterTags();
                                        }, 300);
                                    } catch (error) {
                                        console.error('Error deleting note:', error);
                                        alert(error.message || 'Failed to delete note.');
                                    }
                                }
                            });
                        }

                        const editBtn = updatedCard.querySelector('.edit-btn');
                        if (editBtn) {
                            editBtn.addEventListener('click', async (e) => {
                                e.stopPropagation();
                                try {
                                    const noteData = await api.getNoteContent(newTitle);
                                    modal.show(newTitle, noteData.content, noteData.tags || []);
                                } catch (error) {
                                    console.error('Error loading note content:', error);
                                    modal.show(newTitle, 'Error loading content.', []);
                                }
                            });
                        }

                        const tagElements = updatedCard.querySelectorAll('.note-tags .tag');
                        tagElements.forEach(tagEl => {
                            tagEl.addEventListener('click', (e) => {
                                e.stopPropagation();
                                ui.filterByTag(tagEl.textContent);
                            });
                        });

                        lucide.createIcons();
                    }
                }

                await ui.renderFilterTags();
                this.hide();
            } catch (error) {
                console.error('Error updating note:', error);
                alert(error.message || 'Failed to update note.');
            }
        }
    };

    if (editNoteContentInput) {
        editNoteContentInput.addEventListener('input', () => {
            modal.updateCharCount();
        });
    }

    if (newNoteBtn) {
        newNoteBtn.addEventListener('click', () => modal.showNew());
    }
    if (updateNoteBtn) {
        updateNoteBtn.addEventListener('click', () => modal.handleUpdate());
    }
    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', () => modal.hide());
    }

    if (editModal) {
        editModal.addEventListener('click', (e) => {
            if (e.target === editModal) {
                modal.hide();
            }
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && editModal.style.display === 'flex') {
            modal.hide();
        }
    });

    lucide.createIcons();

    if (noteList) {
        ui.renderNotes();
        ui.renderFilterTags();
    }

    if (editTagsCapsuleToggle) {
        setupCapsule(editTagsCapsuleToggle, editTagsCapsuleMenu, editTagsCapsuleCount, editCurrentTagsList, editAllTagsList, editAddTagInput, editAddTagBtn, editCurrentTags);
    }

    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            ui.performSearch(e.target.value);
        });
    }

    if (filterToggleBtn) {
        filterToggleBtn.addEventListener('click', () => ui.toggleFilterPanel());
    }

    if (clearAllFiltersBtn) {
        clearAllFiltersBtn.addEventListener('click', () => {
            ui.clearAllFilters();
            if (searchInput) {
                searchInput.value = '';
            }
        });
    }
});