/**
 * Wrestling Manager - Roster System
 * Gestion du roster avec localStorage
 */

// ============================================
// ÉTAT DU ROSTER
// ============================================

const RosterState = {
    wrestlers: [],
    currentFilter: 'all',
    currentEditingId: null
};

// ============================================
// INITIALISATION
// ============================================

// Attendre que tout soit chargé
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initRoster);
} else {
    initRoster();
}

function initRoster() {
    console.log('=== INITIALISATION DU ROSTER ===');
    console.log('État du DOM:', document.readyState);
    loadRosterFromStorage();
    console.log('Catcheurs chargés:', RosterState.wrestlers.length);
    initRosterScreen();
    initRosterModal();
    console.log('=== ROSTER INITIALISÉ ===');
}

// ============================================
// NAVIGATION
// ============================================

function initRosterScreen() {
    // Bouton pour aller au roster depuis l'accueil
    const goToRosterBtn = document.getElementById('goToRoster');
    if (goToRosterBtn) {
        goToRosterBtn.addEventListener('click', () => {
            document.getElementById('home-screen').classList.remove('active');
            document.getElementById('roster-screen').classList.add('active');
            renderRoster();
            updateRosterStats();
        });
    }

    // Bouton retour à l'accueil
    const backBtn = document.getElementById('backToHomeFromRoster');
    if (backBtn) {
        backBtn.addEventListener('click', () => {
            document.getElementById('roster-screen').classList.remove('active');
            document.getElementById('home-screen').classList.add('active');
        });
    }

    // Bouton ajouter nouveau catcheur
    const addBtn = document.getElementById('addNewWrestlerRoster');
    if (addBtn) {
        addBtn.addEventListener('click', () => {
            console.log('Bouton Nouveau Catcheur cliqué !');
            openRosterWrestlerModal();
        });
    } else {
        console.error('Bouton addNewWrestlerRoster non trouvé !');
    }

    // Filtres
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            RosterState.currentFilter = this.dataset.filter;
            renderRoster();
        });
    });

    // Recherche
    const searchInput = document.getElementById('rosterSearch');
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            renderRoster(this.value.toLowerCase());
        });
    }
}

// ============================================
// MODAL CATCHEUR ROSTER
// ============================================

function initRosterModal() {
    const modal = document.getElementById('rosterWrestlerModal');
    if (!modal) {
        console.error('Modal rosterWrestlerModal non trouvé !');
        return;
    }
    
    const modalContent = modal.querySelector('.modal-content');
    
    // Empêcher la propagation du clic sur le contenu du modal
    if (modalContent) {
        modalContent.addEventListener('click', (e) => {
            e.stopPropagation();
        });
    }
    
    // Fermer modal avec le bouton X
    const closeBtn = document.getElementById('closeRosterWrestlerModal');
    if (closeBtn) {
        closeBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            modal.classList.remove('active');
            resetRosterForm();
        });
    }

    // Fermer modal UNIQUEMENT si on clique sur l'overlay (fond sombre)
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('active');
            resetRosterForm();
        }
    });

    // Upload photo
    const photoPreview = document.getElementById('rosterPhotoPreview');
    if (photoPreview) {
        photoPreview.addEventListener('click', () => {
            document.getElementById('rosterPhotoInput').click();
        });
    }

    const photoInput = document.getElementById('rosterPhotoInput');
    if (photoInput) {
        photoInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file && file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onload = (event) => updateRosterPhotoPreview(event.target.result);
                reader.readAsDataURL(file);
            }
        });
    }

    // URL photo
    const loadPhotoBtn = document.getElementById('rosterLoadPhotoUrl');
    if (loadPhotoBtn) {
        loadPhotoBtn.addEventListener('click', () => {
            const url = document.getElementById('rosterPhotoUrl').value;
            if (url) updateRosterPhotoPreview(url);
        });
    }

    // Sliders de stats
    ['Strength', 'Speed', 'Technique', 'Charisma'].forEach(stat => {
        const slider = document.getElementById(`rosterStat${stat}`);
        const value = document.getElementById(`roster${stat.substring(0,3)}Value`);
        if (slider && value) {
            slider.addEventListener('input', function() {
                value.textContent = this.value;
            });
        }
    });

    // Sauvegarder
    const saveBtn = document.getElementById('saveRosterWrestler');
    if (saveBtn) {
        saveBtn.addEventListener('click', () => {
            console.log('Bouton Sauvegarder cliqué !');
            saveRosterWrestler();
        });
    } else {
        console.error('Bouton saveRosterWrestler non trouvé !');
    }
}

function openRosterWrestlerModal(wrestlerId = null) {
    console.log('openRosterWrestlerModal appelée avec ID:', wrestlerId);
    
    const modal = document.getElementById('rosterWrestlerModal');
    const title = document.getElementById('rosterModalTitle');
    
    if (!modal) {
        console.error('Modal rosterWrestlerModal non trouvé !');
        return;
    }
    
    if (!title) {
        console.error('Titre modal non trouvé !');
    }
    
    if (wrestlerId) {
        // Mode édition
        const wrestler = RosterState.wrestlers.find(w => w.id === wrestlerId);
        if (!wrestler) return;
        
        title.textContent = 'Modifier le Catcheur';
        RosterState.currentEditingId = wrestlerId;
        
        // Remplir le formulaire
        document.getElementById('rosterWrestlerName').value = wrestler.name;
        document.getElementById('rosterWrestlerNickname').value = wrestler.nickname;
        document.getElementById('rosterWrestlerType').value = wrestler.type;
        document.getElementById('rosterWrestlerFinisher').value = wrestler.finisher;
        document.getElementById('rosterWrestlerCatchphrase').value = wrestler.catchphrase || '';
        
        if (wrestler.photo) {
            updateRosterPhotoPreview(wrestler.photo);
        }
        
        // Stats
        document.getElementById('rosterStatStrength').value = wrestler.stats.strength;
        document.getElementById('rosterStrValue').textContent = wrestler.stats.strength;
        document.getElementById('rosterStatSpeed').value = wrestler.stats.speed;
        document.getElementById('rosterSpdValue').textContent = wrestler.stats.speed;
        document.getElementById('rosterStatTechnique').value = wrestler.stats.technique;
        document.getElementById('rosterTecValue').textContent = wrestler.stats.technique;
        document.getElementById('rosterStatCharisma').value = wrestler.stats.charisma;
        document.getElementById('rosterChaValue').textContent = wrestler.stats.charisma;
    } else {
        // Mode création
        console.log('Mode création - nouveau catcheur');
        if (title) title.textContent = 'Nouveau Catcheur';
        RosterState.currentEditingId = null;
        resetRosterForm();
    }
    
    console.log('Ouverture du modal...');
    modal.classList.add('active');
    console.log('Modal ouvert avec classe active:', modal.classList.contains('active'));
}

function updateRosterPhotoPreview(url) {
    const preview = document.getElementById('rosterPhotoPreview');
    preview.style.backgroundImage = `url(${url})`;
    preview.style.backgroundSize = 'cover';
    preview.style.backgroundPosition = 'center';
    preview.innerHTML = '';
    preview.dataset.photo = url;
}

function resetRosterForm() {
    const nameInput = document.getElementById('rosterWrestlerName');
    const nicknameInput = document.getElementById('rosterWrestlerNickname');
    const typeSelect = document.getElementById('rosterWrestlerType');
    const finisherInput = document.getElementById('rosterWrestlerFinisher');
    const catchphraseInput = document.getElementById('rosterWrestlerCatchphrase');
    const photoUrlInput = document.getElementById('rosterPhotoUrl');
    const preview = document.getElementById('rosterPhotoPreview');
    
    if (nameInput) nameInput.value = '';
    if (nicknameInput) nicknameInput.value = 'Nouveau Catcheur';
    if (typeSelect) typeSelect.value = 'face';
    if (finisherInput) finisherInput.value = 'Finisher';
    if (catchphraseInput) catchphraseInput.value = '';
    if (photoUrlInput) photoUrlInput.value = '';
    
    if (preview) {
        preview.style.backgroundImage = '';
        preview.innerHTML = '<i class="fas fa-camera"></i><span>Cliquez pour ajouter une photo</span>';
        delete preview.dataset.photo;
    }
    
    // Reset stats
    ['Strength', 'Speed', 'Technique', 'Charisma'].forEach(stat => {
        const slider = document.getElementById(`rosterStat${stat}`);
        const valueSpan = document.getElementById(`roster${stat.substring(0,3)}Value`);
        
        if (slider) slider.value = 75;
        if (valueSpan) valueSpan.textContent = 75;
    });
    
    RosterState.currentEditingId = null;
}

function saveRosterWrestler() {
    const nameInput = document.getElementById('rosterWrestlerName');
    
    if (!nameInput) {
        console.error('Input nom non trouvé !');
        alert('Erreur : Formulaire non chargé correctement');
        return;
    }
    
    const name = nameInput.value.trim();
    
    if (!name) {
        alert('Veuillez entrer un nom pour le catcheur !');
        return;
    }
    
    const nicknameInput = document.getElementById('rosterWrestlerNickname');
    const typeSelect = document.getElementById('rosterWrestlerType');
    const finisherInput = document.getElementById('rosterWrestlerFinisher');
    const catchphraseInput = document.getElementById('rosterWrestlerCatchphrase');
    const preview = document.getElementById('rosterPhotoPreview');
    
    const wrestler = {
        id: RosterState.currentEditingId || 'roster_' + Date.now(),
        name: name,
        nickname: nicknameInput ? nicknameInput.value.trim() : 'Nouveau Catcheur',
        type: typeSelect ? typeSelect.value : 'face',
        finisher: finisherInput ? finisherInput.value.trim() : 'Finisher',
        catchphrase: catchphraseInput ? catchphraseInput.value.trim() : '',
        photo: (preview && preview.dataset.photo) ? preview.dataset.photo : '',
        stats: {
            strength: parseInt(document.getElementById('rosterStatStrength')?.value || 75),
            speed: parseInt(document.getElementById('rosterStatSpeed')?.value || 75),
            technique: parseInt(document.getElementById('rosterStatTechnique')?.value || 75),
            charisma: parseInt(document.getElementById('rosterStatCharisma')?.value || 75)
        },
        createdAt: RosterState.currentEditingId 
            ? RosterState.wrestlers.find(w => w.id === RosterState.currentEditingId)?.createdAt 
            : Date.now()
    };
    
    console.log('Sauvegarde du catcheur:', wrestler);
    
    if (RosterState.currentEditingId) {
        // Mise à jour
        const index = RosterState.wrestlers.findIndex(w => w.id === RosterState.currentEditingId);
        RosterState.wrestlers[index] = wrestler;
    } else {
        // Nouveau
        RosterState.wrestlers.push(wrestler);
    }
    
    saveRosterToStorage();
    document.getElementById('rosterWrestlerModal').classList.remove('active');
    renderRoster();
    updateRosterStats();
    
    // Animation de confirmation
    showNotification(`${wrestler.name} a été ${RosterState.currentEditingId ? 'modifié' : 'ajouté au roster'} !`);
}

// ============================================
// AFFICHAGE DU ROSTER
// ============================================

function renderRoster(searchQuery = '') {
    const grid = document.getElementById('rosterGrid');
    const empty = document.getElementById('rosterEmpty');
    
    if (!grid || !empty) {
        console.error('Éléments roster non trouvés:', { grid: !!grid, empty: !!empty });
        return;
    }
    
    let wrestlers = [...RosterState.wrestlers];
    
    // Filtrer par type
    if (RosterState.currentFilter !== 'all') {
        wrestlers = wrestlers.filter(w => w.type === RosterState.currentFilter);
    }
    
    // Filtrer par recherche
    if (searchQuery) {
        wrestlers = wrestlers.filter(w => 
            w.name.toLowerCase().includes(searchQuery) ||
            w.nickname.toLowerCase().includes(searchQuery) ||
            w.finisher.toLowerCase().includes(searchQuery)
        );
    }
    
    if (wrestlers.length === 0) {
        empty.style.display = 'flex';
        grid.innerHTML = '';
        console.log('Aucun catcheur à afficher');
        return;
    }
    
    empty.style.display = 'none';
    console.log('Affichage de', wrestlers.length, 'catcheurs');
    
    grid.innerHTML = wrestlers.map(w => `
        <div class="roster-card ${w.type}" data-id="${w.id}">
            <div class="roster-card-photo">
                ${w.photo ? `<img src="${w.photo}" alt="${w.name}">` : '<i class="fas fa-user"></i>'}
            </div>
            <div class="roster-card-info">
                <h3>${w.name}</h3>
                <p class="roster-card-nickname">${w.nickname}</p>
                <span class="roster-type-badge ${w.type}">${w.type.toUpperCase()}</span>
            </div>
            <div class="roster-card-stats">
                <div class="roster-stat"><i class="fas fa-dumbbell"></i> ${w.stats.strength}</div>
                <div class="roster-stat"><i class="fas fa-bolt"></i> ${w.stats.speed}</div>
                <div class="roster-stat"><i class="fas fa-cog"></i> ${w.stats.technique}</div>
                <div class="roster-stat"><i class="fas fa-star"></i> ${w.stats.charisma}</div>
            </div>
            <div class="roster-card-finisher">
                <i class="fas fa-fire"></i> ${w.finisher}
            </div>
            <div class="roster-card-actions">
                <button class="roster-action-btn edit-btn" onclick="openRosterWrestlerModal('${w.id}')">
                    <i class="fas fa-edit"></i> Modifier
                </button>
                <button class="roster-action-btn delete-btn" onclick="deleteRosterWrestler('${w.id}')">
                    <i class="fas fa-trash"></i> Supprimer
                </button>
            </div>
        </div>
    `).join('');
}

function updateRosterStats() {
    const total = RosterState.wrestlers.length;
    const faces = RosterState.wrestlers.filter(w => w.type === 'face').length;
    const heels = RosterState.wrestlers.filter(w => w.type === 'heel').length;
    const tweeners = RosterState.wrestlers.filter(w => w.type === 'tweener').length;
    
    document.getElementById('rosterCount').textContent = total;
    document.getElementById('rosterFaces').textContent = faces;
    document.getElementById('rosterHeels').textContent = heels;
    document.getElementById('rosterTweeners').textContent = tweeners;
}

function deleteRosterWrestler(id) {
    const wrestler = RosterState.wrestlers.find(w => w.id === id);
    
    if (!confirm(`Êtes-vous sûr de vouloir supprimer ${wrestler.name} du roster ?`)) {
        return;
    }
    
    RosterState.wrestlers = RosterState.wrestlers.filter(w => w.id !== id);
    saveRosterToStorage();
    renderRoster();
    updateRosterStats();
    showNotification(`${wrestler.name} a été supprimé du roster.`);
}

// ============================================
// LOCALSTORAGE
// ============================================

function saveRosterToStorage() {
    try {
        localStorage.setItem('wrestlingManagerRoster', JSON.stringify(RosterState.wrestlers));
    } catch (e) {
        console.error('Erreur lors de la sauvegarde du roster:', e);
        alert('Erreur lors de la sauvegarde du roster. Vérifiez l\'espace de stockage disponible.');
    }
}

function loadRosterFromStorage() {
    try {
        const saved = localStorage.getItem('wrestlingManagerRoster');
        if (saved) {
            RosterState.wrestlers = JSON.parse(saved);
        }
    } catch (e) {
        console.error('Erreur lors du chargement du roster:', e);
        RosterState.wrestlers = [];
    }
}

// ============================================
// NOTIFICATIONS
// ============================================

function showNotification(message) {
    const notif = document.createElement('div');
    notif.className = 'roster-notification';
    notif.innerHTML = `<i class="fas fa-check-circle"></i> ${message}`;
    document.body.appendChild(notif);
    
    setTimeout(() => notif.classList.add('show'), 100);
    setTimeout(() => {
        notif.classList.remove('show');
        setTimeout(() => notif.remove(), 300);
    }, 3000);
}

// ============================================
// INTÉGRATION AVEC LES MATCHS
// ============================================

// Fonction pour obtenir le roster (utilisée par main.js)
function getRosterWrestlers() {
    return RosterState.wrestlers;
}

// Export pour utilisation dans d'autres fichiers
window.RosterAPI = {
    getWrestlers: getRosterWrestlers,
    getWrestlerById: (id) => RosterState.wrestlers.find(w => w.id === id)
};
