
// ============================================
// IMPORT DEPUIS LE ROSTER
// ============================================

// Variable pour stocker le contexte de remplacement
let replaceContext = null;

// Fonction pour choisir du roster dans le setup de match
function showRosterSelectForMatch(team, wrestlerId) {
    console.log('Sélection roster pour match:', team, wrestlerId);
    replaceContext = { type: 'match', team, wrestlerId };
    showRosterSelectModal();
}

// Fonction pour choisir du roster dans le setup de promo
function showRosterSelectForPromo(index) {
    console.log('Sélection roster pour promo:', index);
    replaceContext = { type: 'promo', index };
    showRosterSelectModal();
}

function showRosterSelectModal() {
    const modal = document.getElementById('rosterSelectModal');
    const list = document.getElementById('rosterSelectList');
    
    // Charger les catcheurs du roster
    const rosterWrestlers = window.RosterAPI ? window.RosterAPI.getWrestlers() : [];
    
    if (rosterWrestlers.length === 0) {
        list.innerHTML = `
            <div class="roster-select-empty">
                <i class="fas fa-users-slash"></i>
                <h3>Aucun catcheur dans le roster</h3>
                <p>Ajoutez des catcheurs à votre roster d'abord !</p>
            </div>
        `;
    } else {
        renderRosterSelect(rosterWrestlers);
    }
    
    modal.classList.add('active');
    
    const modalContent = modal.querySelector('.modal-content');
    
    // Empêcher la propagation du clic sur le contenu du modal
    if (modalContent) {
        // Retirer l'ancien listener s'il existe
        const newModalContent = modalContent.cloneNode(true);
        modalContent.parentNode.replaceChild(newModalContent, modalContent);
        
        newModalContent.addEventListener('click', (e) => {
            e.stopPropagation();
        });
    }
    
    // Fermer modal avec le bouton X
    const closeBtn = document.getElementById('closeRosterSelect');
    if (closeBtn) {
        closeBtn.onclick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            modal.classList.remove('active');
            replaceContext = null;
        };
    }
    
    // Fermer modal UNIQUEMENT si on clique sur l'overlay
    modal.onclick = (e) => {
        if (e.target === modal) {
            modal.classList.remove('active');
            replaceContext = null;
        }
    };
    
    // Recherche
    document.getElementById('rosterSelectSearch').oninput = function() {
        const query = this.value.toLowerCase();
        const filtered = rosterWrestlers.filter(w => 
            w.name.toLowerCase().includes(query) || 
            w.nickname.toLowerCase().includes(query)
        );
        renderRosterSelect(filtered);
    };
}

function renderRosterSelect(wrestlers) {
    const list = document.getElementById('rosterSelectList');
    
    // Utiliser replaceWrestler au lieu de importWrestlerFromRoster si on remplace
    const action = replaceContext ? 'replaceWrestlerFromRoster' : 'importWrestlerFromRoster';
    
    list.innerHTML = wrestlers.map(w => `
        <div class="roster-select-item" onclick="${action}('${w.id}')">
            <div class="roster-select-photo">
                ${w.photo ? `<img src="${w.photo}" alt="${w.name}">` : '<i class="fas fa-user"></i>'}
            </div>
            <div class="roster-select-info">
                <h4>${w.name}</h4>
                <p>${w.nickname} • ${w.type.toUpperCase()} • ${w.finisher}</p>
            </div>
            <i class="fas fa-arrow-right" style="color: var(--gold-primary);"></i>
        </div>
    `).join('');
}

// Fonction pour remplacer directement un catcheur dans le match
function replaceWrestlerFromRoster(rosterId) {
    const rosterWrestler = window.RosterAPI.getWrestlerById(rosterId);
    
    if (!rosterWrestler || !replaceContext) return;
    
    console.log('Remplacement du catcheur:', replaceContext);
    
    if (replaceContext.type === 'match') {
        // Trouver le catcheur dans AppState et le remplacer
        const team = replaceContext.team;
        const wrestlerIndex = AppState.wrestlers[team].findIndex(w => w.id === replaceContext.wrestlerId);
        
        if (wrestlerIndex !== -1) {
            // Créer un nouveau catcheur avec les données du roster
            const newWrestler = {
                id: AppState.wrestlers[team][wrestlerIndex].id, // Garder le même ID
                name: rosterWrestler.name,
                nickname: rosterWrestler.nickname,
                type: rosterWrestler.type,
                photo: rosterWrestler.photo,
                finisher: rosterWrestler.finisher,
                catchphrase: rosterWrestler.catchphrase || '',
                stats: { ...rosterWrestler.stats },
                health: 100,
                energy: 100,
                momentum: 50
            };
            
            AppState.wrestlers[team][wrestlerIndex] = newWrestler;
            
            // Rafraîchir l'affichage
            if (typeof renderSetupTeams === 'function') {
                renderSetupTeams();
            }
            
            // Notification
            showRosterNotification(`${rosterWrestler.name} a été ajouté au match !`);
        }
    } else if (replaceContext.type === 'promo') {
        // Remplacer le participant dans PromoState
        const index = replaceContext.index;
        
        if (PromoState && PromoState.participants && PromoState.participants[index]) {
            // Créer un nouveau participant avec les données du roster
            const newParticipant = {
                id: PromoState.participants[index].id, // Garder le même ID
                name: rosterWrestler.name,
                nickname: rosterWrestler.nickname,
                type: rosterWrestler.type,
                photo: rosterWrestler.photo,
                finisher: rosterWrestler.finisher,
                catchphrase: rosterWrestler.catchphrase || '',
                stats: { ...rosterWrestler.stats },
                advantage: PromoState.participants[index].advantage || 50
            };
            
            PromoState.participants[index] = newParticipant;
            
            // Rafraîchir l'affichage
            if (typeof renderSetupParticipants === 'function') {
                renderSetupParticipants();
            }
            
            // Notification
            showRosterNotification(`${rosterWrestler.name} a été ajouté à la promo !`);
        }
    }
    
    // Fermer le modal
    document.getElementById('rosterSelectModal').classList.remove('active');
    replaceContext = null;
}

function importWrestlerFromRoster(wrestlerId) {
    const wrestler = window.RosterAPI.getWrestlerById(wrestlerId);
    
    if (!wrestler) return;
    
    // Remplir le formulaire avec les données du catcheur
    document.getElementById('wrestlerName').value = wrestler.name;
    document.getElementById('wrestlerNickname').value = wrestler.nickname;
    document.getElementById('wrestlerType').value = wrestler.type;
    document.getElementById('wrestlerFinisher').value = wrestler.finisher;
    document.getElementById('wrestlerCatchphrase').value = wrestler.catchphrase || '';
    
    // Photo
    if (wrestler.photo) {
        updatePhotoPreview(wrestler.photo);
        document.getElementById('photoUrl').value = wrestler.photo;
    }
    
    // Stats
    document.getElementById('statStrength').value = wrestler.stats.strength;
    document.getElementById('strValue').textContent = wrestler.stats.strength;
    document.getElementById('statSpeed').value = wrestler.stats.speed;
    document.getElementById('spdValue').textContent = wrestler.stats.speed;
    document.getElementById('statTechnique').value = wrestler.stats.technique;
    document.getElementById('tecValue').textContent = wrestler.stats.technique;
    document.getElementById('statCharisma').value = wrestler.stats.charisma;
    document.getElementById('chaValue').textContent = wrestler.stats.charisma;
    
    // Fermer le modal de sélection
    document.getElementById('rosterSelectModal').classList.remove('active');
    
    // Animation de confirmation
    const notif = document.createElement('div');
    notif.className = 'roster-notification';
    notif.innerHTML = `<i class="fas fa-check-circle"></i> ${wrestler.name} importé du roster !`;
    document.body.appendChild(notif);
    
    setTimeout(() => notif.classList.add('show'), 100);
    setTimeout(() => {
        notif.classList.remove('show');
        setTimeout(() => notif.remove(), 300);
    }, 2000);
}

// Fonction utilitaire pour afficher une notification
function showRosterNotification(message) {
    const notif = document.createElement('div');
    notif.className = 'roster-notification';
    notif.innerHTML = `<i class="fas fa-check-circle"></i> ${message}`;
    document.body.appendChild(notif);
    
    setTimeout(() => notif.classList.add('show'), 100);
    setTimeout(() => {
        notif.classList.remove('show');
        setTimeout(() => notif.remove(), 300);
    }, 2000);
}
