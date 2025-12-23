/**
 * Wrestling Manager - Promo System v4.0
 * Système ULTRA-FLUIDE : Action → Cible → Réaction Immédiate → Vainqueur
 * Inclut: Attaques surprises, Interférences, Score en temps réel
 */

// ============================================
// ÉTAT GLOBAL DES PROMOS
// ============================================

const PromoState = {
    segmentType: 'confrontation',
    location: 'ring',
    participants: [],
    selectedParticipant: null,
    scenario: [],
    segmentEnded: false,
    winner: null,
    // Stats globales du segment
    stats: {
        totalActions: 0,
        physicalActions: 0,
        verbalDuels: 0,
        crowdReactions: 0,
        bigMoments: 0
    }
};

// Catcheurs par défaut
const defaultPromoWrestlers = [
    { id: 'p1', name: 'The Prodigy', nickname: 'Le Prodige', type: 'face', photo: '', catchphrase: "It's my time!", advantage: 50 },
    { id: 'p2', name: 'Dark Phoenix', nickname: "L'Obscur", type: 'heel', photo: '', catchphrase: 'From the ashes!', advantage: 50 },
    { id: 'p3', name: 'Lady Thunder', nickname: "L'Éclair", type: 'face', photo: '', catchphrase: 'Feel the thunder!', advantage: 50 },
    { id: 'p4', name: 'The Beast', nickname: 'Le Monstre', type: 'heel', photo: '', catchphrase: 'Destruction!', advantage: 50 }
];

// ============================================
// ACTIONS PROMO COMPLÈTES
// ============================================

const promoActions = {
    // ===== ATTAQUES VERBALES =====
    'insult': { name: 'Insulte', icon: 'fa-face-angry', effect: 12, category: 'verbal', needsTarget: true, text: 'insulte violemment' },
    'threat': { name: 'Menace', icon: 'fa-skull-crossbones', effect: 15, category: 'verbal', needsTarget: true, text: 'menace de destruction' },
    'mock': { name: 'Moquerie', icon: 'fa-face-laugh-squint', effect: 10, category: 'verbal', needsTarget: true, text: 'se moque cruellement de' },
    'challenge': { name: 'Défi', icon: 'fa-bullhorn', effect: 18, category: 'verbal', needsTarget: true, text: 'lance un défi à' },
    'expose': { name: 'Exposer', icon: 'fa-mask', effect: 25, category: 'verbal', needsTarget: true, text: 'expose les secrets de' },
    'question': { name: 'Interroger', icon: 'fa-question-circle', effect: 8, category: 'verbal', needsTarget: true, text: 'interroge agressivement' },
    'accuse': { name: 'Accuser', icon: 'fa-gavel', effect: 20, category: 'verbal', needsTarget: true, text: 'accuse publiquement' },
    
    // ===== SHOWMANSHIP =====
    'brag': { name: 'Vantardise', icon: 'fa-crown', effect: 10, category: 'self', needsTarget: false, text: 'se vante devant tout le monde' },
    'catchphrase': { name: 'Catchphrase', icon: 'fa-quote-right', effect: 12, category: 'self', needsTarget: false, text: 'crie sa catchphrase légendaire' },
    'crowd-appeal': { name: 'Appel foule', icon: 'fa-users', effect: 10, category: 'self', needsTarget: false, text: 'harangue la foule' },
    'emotional': { name: 'Émotion', icon: 'fa-heart', effect: 15, category: 'self', needsTarget: false, text: 'parle avec une émotion sincère' },
    'pose': { name: 'Pose', icon: 'fa-person-rays', effect: 8, category: 'self', needsTarget: false, text: 'prend une pose iconique' },
    'celebrate': { name: 'Célébrer', icon: 'fa-champagne-glasses', effect: 10, category: 'self', needsTarget: false, text: 'célèbre devant le public' },
    
    // ===== ACTIONS PHYSIQUES =====
    'push': { name: 'Pousser', icon: 'fa-hand', effect: 20, category: 'physical', needsTarget: true, text: 'POUSSE violemment' },
    'slap': { name: 'Gifler', icon: 'fa-hand-back-fist', effect: 30, category: 'physical', needsTarget: true, text: 'GIFLE' },
    'punch': { name: 'Frapper', icon: 'fa-fist-raised', effect: 35, category: 'physical', needsTarget: true, text: 'FRAPPE' },
    'attack': { name: 'Attaque!', icon: 'fa-bolt', effect: 50, category: 'physical', needsTarget: true, text: 'ATTAQUE sauvagement' },
    'finisher-tease': { name: 'Prépare Finisher', icon: 'fa-fire', effect: 40, category: 'physical', needsTarget: true, text: 'prépare son FINISHER sur' },
    'throw': { name: 'Jeter objet', icon: 'fa-paper-plane', effect: 25, category: 'physical', needsTarget: true, text: 'jette un objet sur' },
    'table-break': { name: 'Casser table', icon: 'fa-table', effect: 45, category: 'physical', needsTarget: true, text: 'envoie à travers la TABLE' },
    
    // ===== MOMENTS DRAMATIQUES =====
    'reveal': { name: 'Révélation', icon: 'fa-mask', effect: 30, category: 'dramatic', needsTarget: false, text: 'fait une RÉVÉLATION choquante' },
    'betrayal': { name: 'Trahison!', icon: 'fa-heart-crack', effect: 50, category: 'dramatic', needsTarget: true, text: 'TRAHIT' },
    'alliance': { name: 'Alliance', icon: 'fa-handshake', effect: 25, category: 'dramatic', needsTarget: true, text: 'propose une ALLIANCE à' },
    'heel-turn': { name: 'Heel Turn', icon: 'fa-masks-theater', effect: 40, category: 'dramatic', needsTarget: false, text: 'effectue un HEEL TURN spectaculaire' },
    'face-turn': { name: 'Face Turn', icon: 'fa-sun', effect: 40, category: 'dramatic', needsTarget: false, text: 'effectue un FACE TURN émouvant' },
    'title-challenge': { name: 'Défi titre', icon: 'fa-trophy', effect: 35, category: 'dramatic', needsTarget: true, text: 'défie pour le TITRE' },
    'music-hit': { name: "Musique d'entrée", icon: 'fa-music', effect: 20, category: 'dramatic', needsTarget: false, text: 'fait jouer sa musique d\'entrée' },
    'mic-drop': { name: 'Mic Drop', icon: 'fa-microphone-slash', effect: 20, category: 'dramatic', needsTarget: false, text: 'fait un MIC DROP légendaire' },
    
    // ===== ATTAQUES SPÉCIALES =====
    'sneak-attack': { name: 'Attaque Surprise!', icon: 'fa-user-ninja', effect: 55, category: 'special', needsTarget: true, text: 'attaque par SURPRISE' },
    'interference': { name: 'Interférence!', icon: 'fa-person-running', effect: 45, category: 'special', needsTarget: true, text: 'fait une INTERFÉRENCE contre' },
    'weapon': { name: 'Arme!', icon: 'fa-chair', effect: 50, category: 'special', needsTarget: true, text: 'utilise une ARME sur' }
};

// ============================================
// RÉACTIONS AVEC EFFETS
// ============================================

const promoReactions = {
    // Réactions négatives (défenseur perd)
    'humiliated': { name: 'Humilié', icon: 'fa-face-sad-tear', effect: -25, text: 'est complètement HUMILIÉ', type: 'bad' },
    'stunned': { name: 'Sonné', icon: 'fa-face-dizzy', effect: -15, text: 'est sonné et ne trouve pas ses mots', type: 'bad' },
    'angry-lose': { name: 'Perd son calme', icon: 'fa-face-angry', effect: -18, text: 'perd son calme et explose de rage', type: 'bad' },
    'retreats': { name: 'Recule', icon: 'fa-person-walking-arrow-right', effect: -12, text: 'recule, intimidé', type: 'bad' },
    'falls': { name: 'Tombe!', icon: 'fa-person-falling', effect: -30, text: 'TOMBE au sol', type: 'bad' },
    'ko': { name: 'K.O.!', icon: 'fa-skull', effect: -50, text: 'est mis K.O.!', type: 'bad' },
    'runs': { name: 'Fuit!', icon: 'fa-person-running', effect: -35, text: 'FUIT comme un lâche!', type: 'bad' },
    'cries': { name: 'Craque', icon: 'fa-face-sad-cry', effect: -20, text: 'craque sous la pression', type: 'bad' },
    
    // Réactions neutres
    'silent': { name: 'Silence', icon: 'fa-volume-mute', effect: 0, text: 'reste silencieux...', type: 'neutral' },
    'laughs-nervously': { name: 'Rit nerveusement', icon: 'fa-face-meh', effect: -5, text: 'rit nerveusement', type: 'neutral' },
    'ignores': { name: 'Ignore', icon: 'fa-ban', effect: -3, text: 'ignore complètement', type: 'neutral' },
    
    // Réactions positives (défenseur contre-attaque)
    'comeback': { name: 'Réplique!', icon: 'fa-reply-all', effect: 20, text: 'RÉPLIQUE avec une force incroyable!', type: 'good' },
    'mock-back': { name: 'Contre-moquerie', icon: 'fa-face-grin-tongue', effect: 15, text: 'retourne la moquerie avec brio!', type: 'good' },
    'unfazed': { name: 'Impassible', icon: 'fa-face-meh-blank', effect: 10, text: 'reste complètement impassible', type: 'good' },
    'counter-attack': { name: 'CONTRE-ATTAQUE!', icon: 'fa-fist-raised', effect: 35, text: 'CONTRE-ATTAQUE!', type: 'good' },
    'crowd-turn': { name: 'Retourne la foule', icon: 'fa-people-group', effect: 25, text: 'retourne la foule en sa faveur!', type: 'good' },
    'gets-up': { name: 'Se relève!', icon: 'fa-person-arrow-up-from-line', effect: 20, text: 'se RELÈVE avec détermination!', type: 'good' },
    'blocks': { name: 'Bloque!', icon: 'fa-shield', effect: 15, text: 'BLOQUE l\'attaque!', type: 'good' },
    'reversal': { name: 'Retournement!', icon: 'fa-rotate-right', effect: 30, text: 'effectue un RETOURNEMENT spectaculaire!', type: 'good' }
};

// ============================================
// INITIALISATION
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    initHomeScreen();
    initPromoSetup();
    initPromoScreen();
    console.log('🎤 Wrestling Manager - Promo System v4.0 (Ultra-Fluide) loaded!');
});

// ============================================
// ÉCRAN D'ACCUEIL
// ============================================

function initHomeScreen() {
    document.getElementById('chooseMatch')?.addEventListener('click', function() {
        document.getElementById('home-screen').classList.remove('active');
        document.getElementById('setup-screen').classList.add('active');
    });
    
    document.getElementById('choosePromo')?.addEventListener('click', function() {
        document.getElementById('home-screen').classList.remove('active');
        document.getElementById('promo-setup-screen').classList.add('active');
    });
    
    document.getElementById('backToHomeFromSetup')?.addEventListener('click', function() {
        document.getElementById('setup-screen').classList.remove('active');
        document.getElementById('home-screen').classList.add('active');
    });
    
    document.getElementById('backToHomeFromPromoSetup')?.addEventListener('click', function() {
        document.getElementById('promo-setup-screen').classList.remove('active');
        document.getElementById('home-screen').classList.add('active');
    });
}

// ============================================
// CONFIGURATION PROMO
// ============================================

function initPromoSetup() {
    document.querySelectorAll('.segment-type-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.segment-type-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            PromoState.segmentType = this.dataset.segment;
            adjustParticipants();
        });
    });
    
    document.querySelectorAll('.location-item').forEach(item => {
        item.addEventListener('click', function() {
            document.querySelectorAll('.location-item').forEach(i => i.classList.remove('active'));
            this.classList.add('active');
            PromoState.location = this.querySelector('input')?.value || 'ring';
        });
    });
    
    document.getElementById('addPromoParticipant')?.addEventListener('click', addParticipant);
    document.getElementById('removePromoParticipant')?.addEventListener('click', removeParticipant);
    document.getElementById('startPromoBtn')?.addEventListener('click', startPromo);
    
    // Init avec 2 participants par défaut (confrontation)
    PromoState.participants = [
        { ...defaultPromoWrestlers[0], advantage: 50 },
        { ...defaultPromoWrestlers[1], advantage: 50 }
    ];
    renderSetupParticipants();
}

function adjustParticipants() {
    const minCounts = { 'solo': 1, 'confrontation': 2, 'interview': 2, 'contract': 2, 'celebration': 1, 'multi': 3 };
    const min = minCounts[PromoState.segmentType] || 2;
    while (PromoState.participants.length < min) addParticipant();
    document.getElementById('promoParticipantCount').textContent = PromoState.participants.length;
}

function addParticipant() {
    if (PromoState.participants.length >= 6) return;
    const idx = PromoState.participants.length;
    const template = defaultPromoWrestlers[idx % defaultPromoWrestlers.length];
    PromoState.participants.push({ ...template, id: 'p' + Date.now() + idx, advantage: 50 });
    renderSetupParticipants();
}

function removeParticipant() {
    if (PromoState.participants.length <= 1) return;
    PromoState.participants.pop();
    renderSetupParticipants();
}

function renderSetupParticipants() {
    const container = document.getElementById('promoParticipants');
    if (!container) return;
    
    document.getElementById('promoParticipantCount').textContent = PromoState.participants.length;
    
    container.innerHTML = PromoState.participants.map((p, i) => `
        <div class="wrestler-setup-card" data-index="${i}">
            <div class="wrestler-photo-small">
                ${p.photo ? `<img src="${p.photo}" alt="${p.name}">` : '<i class="fas fa-user"></i>'}
            </div>
            <div class="wrestler-setup-info">
                <h4>${p.name}</h4>
                <p>${p.nickname}</p>
            </div>
            <div class="wrestler-setup-actions">
                <button type="button" class="choose-roster-btn choose-roster-promo"><i class="fas fa-users"></i> Roster</button>
                <button type="button" class="edit-wrestler-btn edit-promo-participant"><i class="fas fa-edit"></i> Éditer</button>
            </div>
        </div>
    `).join('');
    
    // Bouton Éditer
    container.querySelectorAll('.edit-promo-participant').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            openParticipantEditor(parseInt(this.closest('.wrestler-setup-card').dataset.index));
        });
    });
    
    // Bouton Roster
    container.querySelectorAll('.choose-roster-promo').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const index = parseInt(this.closest('.wrestler-setup-card').dataset.index);
            showRosterSelectForPromo(index);
        });
    });
}

function openParticipantEditor(index) {
    const p = PromoState.participants[index];
    if (!p) return;
    
    currentEditingWrestler = { promo: true, index };
    const modal = document.getElementById('wrestlerModal');
    if (!modal) return;
    
    document.getElementById('wrestlerName').value = p.name;
    document.getElementById('wrestlerNickname').value = p.nickname || '';
    document.getElementById('wrestlerType').value = p.type;
    const finisher = document.getElementById('wrestlerFinisher');
    if (finisher) finisher.value = p.finisher || '';
    const catchphrase = document.getElementById('wrestlerCatchphrase');
    if (catchphrase) catchphrase.value = p.catchphrase || '';
    const photoUrl = document.getElementById('photoUrl');
    if (photoUrl) photoUrl.value = p.photo || '';
    
    const preview = document.getElementById('photoPreview');
    if (preview) {
        if (p.photo) {
            preview.innerHTML = `<img src="${p.photo}" alt="Photo">`;
            preview.classList.add('has-image');
        } else {
            preview.innerHTML = '<i class="fas fa-camera"></i><span>Cliquez pour ajouter</span>';
            preview.classList.remove('has-image');
        }
    }
    
    modal.classList.add('active');
}

// Override saveWrestler pour promo
const _origSaveWrestler = window.saveWrestler;
window.saveWrestler = function() {
    if (currentEditingWrestler?.promo) {
        const p = PromoState.participants[currentEditingWrestler.index];
        if (p) {
            p.name = document.getElementById('wrestlerName').value.trim() || 'Catcheur';
            p.nickname = document.getElementById('wrestlerNickname')?.value.trim() || '';
            p.type = document.getElementById('wrestlerType').value;
            const catchphrase = document.getElementById('wrestlerCatchphrase');
            if (catchphrase) p.catchphrase = catchphrase.value.trim();
            const img = document.getElementById('photoPreview')?.querySelector('img');
            const photoUrl = document.getElementById('photoUrl');
            p.photo = img?.src || photoUrl?.value.trim() || '';
        }
        document.getElementById('wrestlerModal').classList.remove('active');
        renderSetupParticipants();
        if (document.getElementById('promo-screen')?.classList.contains('active')) {
            renderPromoInterface();
        }
        return;
    }
    if (typeof _origSaveWrestler === 'function') _origSaveWrestler();
};

// ============================================
// DÉMARRAGE DU SEGMENT
// ============================================

function startPromo() {
    document.getElementById('promo-setup-screen').classList.remove('active');
    document.getElementById('promo-screen').classList.add('active');
    
    // Reset complet
    PromoState.scenario = [];
    PromoState.selectedParticipant = null;
    PromoState.segmentEnded = false;
    PromoState.winner = null;
    PromoState.stats = { totalActions: 0, physicalActions: 0, verbalDuels: 0, crowdReactions: 0, bigMoments: 0 };
    PromoState.participants.forEach(p => p.advantage = 50);
    
    renderPromoInterface();
    addPromoComment("🎬 LE SEGMENT COMMENCE ! Sélectionnez un participant pour agir.");
}

// ============================================
// INTERFACE PRINCIPALE DU SEGMENT
// ============================================

function initPromoScreen() {
    document.getElementById('backToPromoSetup')?.addEventListener('click', () => {
        if (PromoState.scenario.length > 0 && !confirm('Quitter le segment en cours ?')) return;
        document.getElementById('promo-screen').classList.remove('active');
        document.getElementById('promo-setup-screen').classList.add('active');
    });
    
    document.getElementById('togglePromoScenario')?.addEventListener('click', () => {
        document.getElementById('promoScenarioPanel')?.classList.toggle('open');
    });
    
    document.getElementById('closePromoScenario')?.addEventListener('click', () => {
        document.getElementById('promoScenarioPanel')?.classList.remove('open');
    });
    
    document.getElementById('undoPromoAction')?.addEventListener('click', undoLastAction);
    document.getElementById('exportPromoScenario')?.addEventListener('click', exportScenario);
    document.getElementById('clearPromoScenario')?.addEventListener('click', () => {
        if (confirm('Effacer tout le script ?')) {
            PromoState.scenario = [];
            PromoState.participants.forEach(p => p.advantage = 50);
            PromoState.stats = { totalActions: 0, physicalActions: 0, verbalDuels: 0, crowdReactions: 0, bigMoments: 0 };
            renderPromoInterface();
            addPromoComment("📝 Script effacé. Nouveau départ !");
        }
    });
}

function renderPromoInterface() {
    updatePromoHeader();
    renderParticipantsPanel();
    renderActionsPanel();
    renderScenario();
    updateSpeakerDisplay();
}

function updatePromoHeader() {
    const names = { 'solo': 'PROMO SOLO', 'confrontation': 'CONFRONTATION', 'interview': 'INTERVIEW', 'contract': 'SIGNATURE', 'celebration': 'CÉLÉBRATION', 'multi': 'SEGMENT MULTI' };
    const locations = { 'ring': 'Sur le Ring', 'backstage': 'Backstage', 'entrance': 'Rampe', 'office': 'Bureau GM', 'parking': 'Parking', 'locker': 'Vestiaire' };
    
    const typeDisplay = document.getElementById('promoTypeDisplay');
    const locDisplay = document.getElementById('promoLocationDisplay');
    if (typeDisplay) typeDisplay.textContent = names[PromoState.segmentType] || 'SEGMENT';
    if (locDisplay) locDisplay.textContent = locations[PromoState.location] || 'Ring';
}

// ============================================
// PANNEAU DES PARTICIPANTS (avec barres d'avantage)
// ============================================

function renderParticipantsPanel() {
    const panel = document.getElementById('promoParticipantsPanel');
    if (!panel) return;
    
    // Trouver le leader actuel
    const sorted = [...PromoState.participants].sort((a, b) => b.advantage - a.advantage);
    const leader = sorted[0];
    
    panel.innerHTML = `
        <div class="participants-header">
            <h3><i class="fas fa-users"></i> Participants</h3>
            <div class="leader-badge ${leader && leader.advantage > 60 ? 'dominant' : ''}">
                ${leader ? `<i class="fas fa-crown"></i> ${leader.name}` : ''}
            </div>
        </div>
        
        <div class="participants-list">
            ${PromoState.participants.map(p => {
                const isSelected = PromoState.selectedParticipant?.id === p.id;
                const isLeading = p.advantage >= 60;
                const isLosing = p.advantage <= 30;
                const isKO = p.advantage <= 0;
                
                return `
                    <div class="promo-participant-card ${isSelected ? 'selected' : ''} ${isLeading ? 'leading' : ''} ${isLosing ? 'struggling' : ''} ${isKO ? 'ko' : ''}" 
                         data-id="${p.id}" ${isKO ? '' : 'onclick="selectParticipant(\'' + p.id + '\')"'}>
                        <div class="participant-photo">
                            ${p.photo ? `<img src="${p.photo}" alt="${p.name}">` : `<i class="fas fa-user"></i>`}
                            ${isSelected ? '<div class="mic-indicator"><i class="fas fa-microphone"></i></div>' : ''}
                            ${isKO ? '<div class="ko-overlay">K.O.</div>' : ''}
                        </div>
                        <div class="participant-info">
                            <h4>${p.name}</h4>
                            <span class="type-tag ${p.type}">${p.type}</span>
                        </div>
                        <div class="advantage-meter">
                            <div class="advantage-bar-bg">
                                <div class="advantage-bar-fill ${isLeading ? 'high' : isLosing ? 'low' : 'mid'}" style="width: ${Math.max(0, p.advantage)}%"></div>
                            </div>
                            <span class="advantage-value ${isLeading ? 'winning' : isLosing ? 'losing' : ''}">${Math.round(p.advantage)}%</span>
                        </div>
                    </div>
                `;
            }).join('')}
        </div>
        
        <div class="segment-controls">
            <button class="control-btn surprise-btn" onclick="showSurpriseAttackModal()">
                <i class="fas fa-user-ninja"></i> Attaque Surprise
            </button>
            <button class="control-btn interference-btn" onclick="showInterferenceModal()">
                <i class="fas fa-person-running"></i> Interférence
            </button>
            <button class="control-btn end-btn" onclick="endSegment()">
                <i class="fas fa-flag-checkered"></i> Fin du Segment
            </button>
        </div>
    `;
}

function selectParticipant(id) {
    const p = PromoState.participants.find(p => p.id === id);
    if (!p || p.advantage <= 0) return;
    
    PromoState.selectedParticipant = p;
    renderParticipantsPanel();
    renderActionsPanel();
    updateSpeakerDisplay();
    addPromoComment(`🎤 ${p.name} prend le micro !`);
}

function updateSpeakerDisplay() {
    const p = PromoState.selectedParticipant;
    const photo = document.getElementById('speakerPhoto');
    const placeholder = document.getElementById('speakerPhotoPlaceholder');
    const name = document.getElementById('speakerName');
    const role = document.getElementById('speakerRole');
    
    if (!p) {
        if (photo) photo.style.display = 'none';
        if (placeholder) placeholder.style.display = 'block';
        if (name) name.textContent = 'Sélectionnez un participant';
        if (role) role.textContent = 'Cliquez sur un catcheur pour lui donner la parole';
        return;
    }
    
    if (p.photo && photo) {
        photo.src = p.photo;
        photo.style.display = 'block';
        if (placeholder) placeholder.style.display = 'none';
    } else {
        if (photo) photo.style.display = 'none';
        if (placeholder) placeholder.style.display = 'block';
    }
    if (name) name.textContent = p.name;
    if (role) role.textContent = `${p.nickname} • ${Math.round(p.advantage)}% d'avantage`;
}

// ============================================
// PANNEAU DES ACTIONS
// ============================================

function renderActionsPanel() {
    const panel = document.getElementById('promoActionsPanel');
    if (!panel) return;
    
    if (!PromoState.selectedParticipant || PromoState.segmentEnded) {
        panel.innerHTML = `
            <div class="no-selection">
                <i class="fas fa-hand-pointer"></i>
                <p>${PromoState.segmentEnded ? 'Le segment est terminé' : 'Sélectionnez un participant pour voir ses actions'}</p>
            </div>
        `;
        return;
    }
    
    const categories = {
        'verbal': { name: '💬 Attaques Verbales', icon: 'fa-comment-dots', actions: [] },
        'self': { name: '✨ Showmanship', icon: 'fa-star', actions: [] },
        'physical': { name: '👊 Actions Physiques', icon: 'fa-fist-raised', actions: [] },
        'dramatic': { name: '🎭 Moments Dramatiques', icon: 'fa-theater-masks', actions: [] },
        'special': { name: '⚡ Attaques Spéciales', icon: 'fa-bolt', actions: [] }
    };
    
    Object.entries(promoActions).forEach(([key, action]) => {
        if (categories[action.category]) {
            categories[action.category].actions.push({ key, ...action });
        }
    });
    
    panel.innerHTML = `
        <h3><i class="fas fa-gamepad"></i> Actions de <span class="current-actor">${PromoState.selectedParticipant.name}</span></h3>
        
        <div class="promo-actions-tabs">
            ${Object.entries(categories).map(([cat, data], i) => `
                <button class="action-tab ${i === 0 ? 'active' : ''}" data-category="${cat}">
                    <i class="fas ${data.icon}"></i>
                    <span>${data.name.split(' ')[0]}</span>
                </button>
            `).join('')}
        </div>
        
        <div class="promo-actions-content">
            ${Object.entries(categories).map(([cat, data], i) => `
                <div class="action-category-panel ${i === 0 ? 'active' : ''}" data-category="${cat}">
                    <div class="action-grid">
                        ${data.actions.map(a => `
                            <button class="action-btn ${cat} ${a.effect >= 40 ? 'powerful' : ''}" 
                                    onclick="handlePromoAction('${a.key}')">
                                <i class="fas ${a.icon}"></i>
                                <span>${a.name}</span>
                                <small class="effect-indicator">+${a.effect}</small>
                            </button>
                        `).join('')}
                    </div>
                </div>
            `).join('')}
        </div>
    `;
    
    // Tab switching
    panel.querySelectorAll('.action-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            panel.querySelectorAll('.action-tab').forEach(t => t.classList.remove('active'));
            panel.querySelectorAll('.action-category-panel').forEach(p => p.classList.remove('active'));
            tab.classList.add('active');
            panel.querySelector(`.action-category-panel[data-category="${tab.dataset.category}"]`)?.classList.add('active');
        });
    });
}

// ============================================
// GESTION DES ACTIONS → CIBLE → RÉACTION
// ============================================

function handlePromoAction(actionKey) {
    if (!PromoState.selectedParticipant || PromoState.segmentEnded) return;
    
    const action = promoActions[actionKey];
    if (!action) return;
    
    PromoState.stats.totalActions++;
    
    // Actions sans cible (self/showmanship)
    if (!action.needsTarget) {
        executeSelfAction(actionKey, action);
        return;
    }
    
    // Actions avec cible → modal de sélection
    const targets = PromoState.participants.filter(p => p.id !== PromoState.selectedParticipant.id && p.advantage > 0);
    
    if (targets.length === 0) {
        addPromoComment("⚠️ Pas de cible disponible !");
        return;
    }
    
    if (targets.length === 1) {
        // Une seule cible → exécuter directement
        executeTargetedAction(actionKey, action, targets[0]);
        return;
    }
    
    // Plusieurs cibles → montrer modal de sélection
    showTargetSelectionModal(actionKey, action, targets);
}

function executeSelfAction(actionKey, action) {
    const actor = PromoState.selectedParticipant;
    
    // Boost propre avantage
    actor.advantage = Math.min(100, actor.advantage + action.effect);
    
    const text = `<strong>${actor.name}</strong> ${action.text} !`;
    
    PromoState.scenario.push({
        type: 'action',
        actor: actor.name,
        action: actionKey,
        text: text,
        category: action.category,
        time: new Date().toLocaleTimeString()
    });
    
    // Effet visuel
    if (action.category === 'dramatic') {
        PromoState.stats.bigMoments++;
        triggerDramaticEffect();
    }
    
    addPromoComment(`✨ ${actor.name} ${action.text} !`);
    renderPromoInterface();
    
    // Montrer réaction de la foule
    showCrowdReactionModal(actor, action);
}

function showTargetSelectionModal(actionKey, action, targets) {
    const modal = getOrCreateModal('targetSelectionModal', `
        <div class="modal-overlay" id="targetSelectionModal">
            <div class="modal-content target-selection-modal">
                <div class="modal-header">
                    <h2><i class="fas fa-crosshairs"></i> Choisir la cible</h2>
                </div>
                <div class="action-being-used">
                    <i class="fas ${action.icon}"></i>
                    <span>${action.name}</span>
                </div>
                <div class="targets-grid" id="targetsGrid"></div>
            </div>
        </div>
    `);
    
    const grid = document.getElementById('targetsGrid');
    grid.innerHTML = targets.map(t => `
        <div class="target-card" onclick="selectTarget('${actionKey}', '${t.id}')">
            <div class="target-photo">
                ${t.photo ? `<img src="${t.photo}" alt="${t.name}">` : '<i class="fas fa-user"></i>'}
            </div>
            <div class="target-info">
                <h4>${t.name}</h4>
                <span class="target-advantage ${t.advantage <= 30 ? 'low' : t.advantage >= 70 ? 'high' : ''}">${Math.round(t.advantage)}%</span>
            </div>
        </div>
    `).join('');
    
    modal.classList.add('active');
    modal.onclick = (e) => { if (e.target === modal) modal.classList.remove('active'); };
}

window.selectTarget = function(actionKey, targetId) {
    document.getElementById('targetSelectionModal')?.classList.remove('active');
    
    const action = promoActions[actionKey];
    const target = PromoState.participants.find(p => p.id === targetId);
    
    if (action && target) {
        executeTargetedAction(actionKey, action, target);
    }
};

function executeTargetedAction(actionKey, action, target) {
    const attacker = PromoState.selectedParticipant;
    
    // Enregistrer l'action
    const text = `<strong>${attacker.name}</strong> ${action.text} <strong>${target.name}</strong> !`;
    
    PromoState.scenario.push({
        type: 'action',
        attacker: attacker.name,
        target: target.name,
        action: actionKey,
        text: text,
        category: action.category,
        effect: action.effect,
        time: new Date().toLocaleTimeString()
    });
    
    // Stats
    if (action.category === 'physical' || action.category === 'special') {
        PromoState.stats.physicalActions++;
        triggerImpactEffect();
    } else if (action.category === 'verbal') {
        PromoState.stats.verbalDuels++;
    } else if (action.category === 'dramatic') {
        PromoState.stats.bigMoments++;
        triggerDramaticEffect();
    }
    
    addPromoComment(`${action.category === 'physical' ? '💥' : action.category === 'special' ? '⚡' : '🎤'} ${attacker.name} ${action.text} ${target.name} !`);
    renderScenario();
    
    // IMMÉDIATEMENT montrer les options de réaction
    showReactionModal(attacker, target, action);
}

// ============================================
// MODAL DE RÉACTION (FLUIDE ET INTERACTIF)
// ============================================

function showReactionModal(attacker, target, action) {
    const modal = getOrCreateModal('promoReactionModal', `
        <div class="modal-overlay reaction-modal" id="promoReactionModal">
            <div class="modal-content reaction-modal-content">
                <div class="reaction-confrontation">
                    <div class="reaction-fighter attacker">
                        <div class="fighter-photo"></div>
                        <span class="fighter-name"></span>
                        <span class="fighter-action"></span>
                    </div>
                    <div class="reaction-vs">
                        <i class="fas fa-bolt"></i>
                    </div>
                    <div class="reaction-fighter defender">
                        <div class="fighter-photo"></div>
                        <span class="fighter-name"></span>
                        <span class="fighter-status"></span>
                    </div>
                </div>
                
                <div class="reaction-question">
                    <h3><i class="fas fa-question-circle"></i> Comment <span id="rxDefenderNameQ"></span> réagit ?</h3>
                </div>
                
                <div class="reaction-options-grid" id="reactionOptionsGrid"></div>
            </div>
        </div>
    `);
    
    // Remplir les infos des combattants
    const attackerPhotoDiv = modal.querySelector('.attacker .fighter-photo');
    const defenderPhotoDiv = modal.querySelector('.defender .fighter-photo');
    
    attackerPhotoDiv.innerHTML = attacker.photo ? `<img src="${attacker.photo}" alt="${attacker.name}">` : '<i class="fas fa-user"></i>';
    defenderPhotoDiv.innerHTML = target.photo ? `<img src="${target.photo}" alt="${target.name}">` : '<i class="fas fa-user"></i>';
    
    modal.querySelector('.attacker .fighter-name').textContent = attacker.name;
    modal.querySelector('.attacker .fighter-action').textContent = action.name;
    modal.querySelector('.defender .fighter-name').textContent = target.name;
    modal.querySelector('.defender .fighter-status').textContent = `${Math.round(target.advantage)}% avantage`;
    document.getElementById('rxDefenderNameQ').textContent = target.name;
    
    // Générer les options de réaction appropriées
    const options = getReactionOptionsForAction(action, target);
    const optionsGrid = document.getElementById('reactionOptionsGrid');
    
    optionsGrid.innerHTML = options.map(r => `
        <button class="reaction-option ${r.type}" onclick="applyReaction('${r.key}', '${attacker.id}', '${target.id}', '${action.effect}')">
            <div class="reaction-icon"><i class="fas ${r.icon}"></i></div>
            <div class="reaction-details">
                <span class="reaction-name">${r.name}</span>
                <small class="reaction-desc">${target.name} ${r.text}</small>
            </div>
            <div class="reaction-effect ${r.effect > 0 ? 'positive' : r.effect < -20 ? 'very-negative' : r.effect < 0 ? 'negative' : 'neutral'}">
                ${r.effect > 0 ? '+' : ''}${r.effect}
            </div>
        </button>
    `).join('');
    
    modal.classList.add('active');
}

function getReactionOptionsForAction(action, target) {
    let options = [];
    
    // Selon le type d'action, proposer des réactions appropriées
    if (action.category === 'physical' || action.category === 'special') {
        // Réactions physiques
        options = [
            promoReactions['falls'],
            promoReactions['ko'],
            promoReactions['stunned'],
            promoReactions['retreats'],
            promoReactions['blocks'],
            promoReactions['counter-attack'],
            promoReactions['gets-up'],
            promoReactions['reversal']
        ];
    } else if (action.category === 'verbal') {
        // Réactions verbales
        options = [
            promoReactions['humiliated'],
            promoReactions['stunned'],
            promoReactions['angry-lose'],
            promoReactions['cries'],
            promoReactions['silent'],
            promoReactions['comeback'],
            promoReactions['mock-back'],
            promoReactions['crowd-turn'],
            promoReactions['unfazed']
        ];
    } else if (action.category === 'dramatic') {
        // Réactions dramatiques
        options = [
            promoReactions['stunned'],
            promoReactions['humiliated'],
            promoReactions['runs'],
            promoReactions['silent'],
            promoReactions['comeback'],
            promoReactions['counter-attack'],
            promoReactions['crowd-turn']
        ];
    }
    
    // Ajouter la clé à chaque option
    return options.map(o => {
        const key = Object.keys(promoReactions).find(k => promoReactions[k] === o);
        return { key, ...o };
    });
}

window.applyReaction = function(reactionKey, attackerId, targetId, actionEffect) {
    document.getElementById('promoReactionModal')?.classList.remove('active');
    
    const reaction = promoReactions[reactionKey];
    const attacker = PromoState.participants.find(p => p.id === attackerId);
    const target = PromoState.participants.find(p => p.id === targetId);
    
    if (!reaction || !attacker || !target) return;
    
    actionEffect = parseInt(actionEffect);
    
    // Appliquer les effets
    if (reaction.type === 'bad') {
        // Mauvaise réaction = attaquant gagne de l'avantage
        attacker.advantage = Math.min(100, attacker.advantage + actionEffect);
        target.advantage = Math.max(0, target.advantage + reaction.effect);
    } else if (reaction.type === 'good') {
        // Bonne réaction (contre) = défenseur gagne, attaquant perd
        target.advantage = Math.min(100, target.advantage + reaction.effect);
        attacker.advantage = Math.max(0, attacker.advantage - (actionEffect / 2));
    } else {
        // Neutre
        attacker.advantage = Math.min(100, attacker.advantage + (actionEffect / 2));
        target.advantage = Math.max(0, target.advantage + reaction.effect);
    }
    
    // Enregistrer la réaction
    const text = `<em>${target.name} ${reaction.text}</em>`;
    
    PromoState.scenario.push({
        type: 'reaction',
        actor: target.name,
        reaction: reactionKey,
        text: text,
        effect: reaction.effect,
        time: new Date().toLocaleTimeString()
    });
    
    // Commentaire approprié
    let comment = '';
    if (reaction.type === 'good') {
        comment = `🔥 ${target.name} ${reaction.text}`;
    } else if (reaction.type === 'bad' && reaction.effect <= -25) {
        comment = `😱 ${target.name} ${reaction.text}`;
    } else {
        comment = `${target.name} ${reaction.text}`;
    }
    addPromoComment(comment);
    
    // Vérifier KO ou fin possible
    renderPromoInterface();
    checkForDominance();
};

// ============================================
// RÉACTION DE LA FOULE (pour actions self)
// ============================================

function showCrowdReactionModal(performer, action) {
    const modal = getOrCreateModal('crowdReactionModal', `
        <div class="modal-overlay crowd-modal" id="crowdReactionModal">
            <div class="modal-content crowd-modal-content">
                <div class="crowd-header">
                    <i class="fas fa-users"></i>
                    <h2>Réaction de la foule</h2>
                    <p>Comment le public réagit à ${performer.name} ?</p>
                </div>
                <div class="crowd-options" id="crowdOptionsGrid"></div>
            </div>
        </div>
    `);
    
    const options = [
        { key: 'huge-pop', icon: 'fa-explosion', name: 'ÉNORME POP !', effect: 15, emoji: '🔥' },
        { key: 'cheer', icon: 'fa-hands-clapping', name: 'Ovation', effect: 10, emoji: '👏' },
        { key: 'chant', icon: 'fa-bullhorn', name: 'Chant du nom', effect: 12, emoji: '📣' },
        { key: 'mixed', icon: 'fa-scale-balanced', name: 'Mitigé', effect: 0, emoji: '😐' },
        { key: 'boo', icon: 'fa-thumbs-down', name: 'Huées', effect: -5, emoji: '👎' },
        { key: 'boring', icon: 'fa-bed', name: '"BORING!"', effect: -10, emoji: '😴' },
        { key: 'silence', icon: 'fa-volume-xmark', name: 'Silence gênant', effect: -8, emoji: '...' }
    ];
    
    document.getElementById('crowdOptionsGrid').innerHTML = options.map(o => `
        <button class="crowd-option ${o.effect > 0 ? 'positive' : o.effect < 0 ? 'negative' : 'neutral'}" 
                onclick="applyCrowdReaction('${performer.id}', '${o.key}', ${o.effect}, '${o.name}')">
            <span class="crowd-emoji">${o.emoji}</span>
            <i class="fas ${o.icon}"></i>
            <span>${o.name}</span>
            <small>${o.effect > 0 ? '+' : ''}${o.effect}</small>
        </button>
    `).join('');
    
    modal.classList.add('active');
    modal.onclick = (e) => { if (e.target === modal) modal.classList.remove('active'); };
}

window.applyCrowdReaction = function(performerId, reactionKey, effect, name) {
    document.getElementById('crowdReactionModal')?.classList.remove('active');
    
    const performer = PromoState.participants.find(p => p.id === performerId);
    if (!performer) return;
    
    performer.advantage = Math.max(0, Math.min(100, performer.advantage + effect));
    PromoState.stats.crowdReactions++;
    
    const crowdTexts = {
        'huge-pop': '🔥 ÉNORME POP de la foule !',
        'cheer': '👏 La foule acclame !',
        'chant': '📣 La foule chante le nom !',
        'mixed': '😐 Réaction mitigée',
        'boo': '👎 Des huées !',
        'boring': '😴 "BORING!" chante la foule...',
        'silence': '... Un silence gênant'
    };
    
    PromoState.scenario.push({
        type: 'crowd',
        text: crowdTexts[reactionKey] || name,
        effect: effect,
        time: new Date().toLocaleTimeString()
    });
    
    addPromoComment(crowdTexts[reactionKey]);
    renderPromoInterface();
    checkForDominance();
};

// ============================================
// ATTAQUES SURPRISES ET INTERFÉRENCES
// ============================================

window.showSurpriseAttackModal = function() {
    const modal = getOrCreateModal('surpriseAttackModal', `
        <div class="modal-overlay surprise-modal" id="surpriseAttackModal">
            <div class="modal-content surprise-modal-content">
                <div class="surprise-header">
                    <i class="fas fa-user-ninja"></i>
                    <h2>ATTAQUE SURPRISE !</h2>
                    <p>Un nouveau catcheur arrive et attaque !</p>
                </div>
                
                <div class="surprise-form">
                    <div class="form-group">
                        <label><i class="fas fa-user-secret"></i> Nom de l'attaquant surprise</label>
                        <input type="text" id="surpriseAttackerName" placeholder="Nom du catcheur...">
                    </div>
                    
                    <div class="form-group">
                        <label><i class="fas fa-crosshairs"></i> Cible de l'attaque</label>
                        <div class="surprise-targets" id="surpriseTargets"></div>
                    </div>
                    
                    <div class="form-group">
                        <label><i class="fas fa-bolt"></i> Type d'attaque</label>
                        <div class="attack-types">
                            <button class="attack-type-btn active" data-type="sneak">Par derrière</button>
                            <button class="attack-type-btn" data-type="weapon">Avec une arme</button>
                            <button class="attack-type-btn" data-type="finisher">Finisher!</button>
                        </div>
                    </div>
                </div>
                
                <div class="surprise-footer">
                    <button class="cancel-btn" onclick="closeSurpriseModal()">Annuler</button>
                    <button class="confirm-btn" onclick="executeSurpriseAttack()">
                        <i class="fas fa-skull"></i> ATTAQUER !
                    </button>
                </div>
            </div>
        </div>
    `);
    
    // Remplir les cibles
    document.getElementById('surpriseTargets').innerHTML = PromoState.participants.filter(p => p.advantage > 0).map(p => `
        <label class="target-radio">
            <input type="radio" name="surpriseTarget" value="${p.id}">
            <span class="target-label">
                ${p.photo ? `<img src="${p.photo}" alt="${p.name}">` : '<i class="fas fa-user"></i>'}
                ${p.name}
            </span>
        </label>
    `).join('');
    
    // Type buttons
    modal.querySelectorAll('.attack-type-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            modal.querySelectorAll('.attack-type-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });
    
    modal.classList.add('active');
    modal.onclick = (e) => { if (e.target === modal) modal.classList.remove('active'); };
};

window.closeSurpriseModal = function() {
    document.getElementById('surpriseAttackModal')?.classList.remove('active');
};

window.executeSurpriseAttack = function() {
    const name = document.getElementById('surpriseAttackerName')?.value.trim();
    const targetId = document.querySelector('input[name="surpriseTarget"]:checked')?.value;
    const attackType = document.querySelector('.attack-type-btn.active')?.dataset.type || 'sneak';
    
    if (!name || !targetId) {
        alert('Veuillez remplir tous les champs !');
        return;
    }
    
    const target = PromoState.participants.find(p => p.id === targetId);
    if (!target) return;
    
    document.getElementById('surpriseAttackModal')?.classList.remove('active');
    
    // Effet selon le type
    const effects = { 'sneak': 35, 'weapon': 45, 'finisher': 60 };
    const texts = {
        'sneak': `${name} surgit de nulle part et ATTAQUE ${target.name} par derrière !`,
        'weapon': `${name} débarque avec une ARME et frappe ${target.name} !`,
        'finisher': `${name} apparaît et FINISHER ${target.name} !`
    };
    
    // Appliquer les dégâts
    target.advantage = Math.max(0, target.advantage - effects[attackType]);
    PromoState.stats.bigMoments++;
    
    PromoState.scenario.push({
        type: 'surprise',
        attacker: name,
        target: target.name,
        attackType: attackType,
        text: `⚡ <strong>ATTAQUE SURPRISE !</strong> ${texts[attackType]}`,
        time: new Date().toLocaleTimeString()
    });
    
    triggerSurpriseEffect();
    addPromoComment(`⚡ ATTAQUE SURPRISE ! ${name} frappe ${target.name} !`);
    renderPromoInterface();
    checkForDominance();
};

window.showInterferenceModal = function() {
    const modal = getOrCreateModal('interferenceModal', `
        <div class="modal-overlay interference-modal" id="interferenceModal">
            <div class="modal-content interference-modal-content">
                <div class="interference-header">
                    <i class="fas fa-person-running"></i>
                    <h2>INTERFÉRENCE !</h2>
                    <p>Quelqu'un intervient dans le segment !</p>
                </div>
                
                <div class="interference-form">
                    <div class="form-group">
                        <label><i class="fas fa-user"></i> Qui intervient ?</label>
                        <input type="text" id="interferencePersonName" placeholder="Nom...">
                    </div>
                    
                    <div class="form-group">
                        <label><i class="fas fa-heart"></i> Pour aider qui ?</label>
                        <div class="help-targets" id="helpTargets"></div>
                    </div>
                    
                    <div class="form-group">
                        <label><i class="fas fa-hand-fist"></i> Type d'interférence</label>
                        <div class="interference-types">
                            <button class="int-type-btn active" data-type="distract">Distraction</button>
                            <button class="int-type-btn" data-type="protect">Protection</button>
                            <button class="int-type-btn" data-type="attack">Attaque adverse</button>
                            <button class="int-type-btn" data-type="object">Donne un objet</button>
                        </div>
                    </div>
                </div>
                
                <div class="interference-footer">
                    <button class="cancel-btn" onclick="closeInterferenceModal()">Annuler</button>
                    <button class="confirm-btn" onclick="executeInterference()">
                        <i class="fas fa-running"></i> INTERVENIR !
                    </button>
                </div>
            </div>
        </div>
    `);
    
    // Remplir les cibles à aider
    document.getElementById('helpTargets').innerHTML = PromoState.participants.map(p => `
        <label class="target-radio">
            <input type="radio" name="helpTarget" value="${p.id}">
            <span class="target-label">
                ${p.photo ? `<img src="${p.photo}" alt="${p.name}">` : '<i class="fas fa-user"></i>'}
                ${p.name}
            </span>
        </label>
    `).join('');
    
    // Type buttons
    modal.querySelectorAll('.int-type-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            modal.querySelectorAll('.int-type-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });
    
    modal.classList.add('active');
    modal.onclick = (e) => { if (e.target === modal) modal.classList.remove('active'); };
};

window.closeInterferenceModal = function() {
    document.getElementById('interferenceModal')?.classList.remove('active');
};

window.executeInterference = function() {
    const name = document.getElementById('interferencePersonName')?.value.trim();
    const helpId = document.querySelector('input[name="helpTarget"]:checked')?.value;
    const intType = document.querySelector('.int-type-btn.active')?.dataset.type || 'distract';
    
    if (!name || !helpId) {
        alert('Veuillez remplir tous les champs !');
        return;
    }
    
    const helped = PromoState.participants.find(p => p.id === helpId);
    if (!helped) return;
    
    document.getElementById('interferenceModal')?.classList.remove('active');
    
    // Effet selon le type
    const effects = { 'distract': 15, 'protect': 20, 'attack': 25, 'object': 15 };
    const texts = {
        'distract': `${name} crée une DISTRACTION en faveur de ${helped.name} !`,
        'protect': `${name} intervient pour PROTÉGER ${helped.name} !`,
        'attack': `${name} attaque l'adversaire de ${helped.name} !`,
        'object': `${name} donne un objet à ${helped.name} !`
    };
    
    // Appliquer le bonus
    helped.advantage = Math.min(100, helped.advantage + effects[intType]);
    
    // Si attaque, réduire les autres
    if (intType === 'attack') {
        PromoState.participants.forEach(p => {
            if (p.id !== helpId && p.advantage > 0) {
                p.advantage = Math.max(0, p.advantage - 15);
            }
        });
    }
    
    PromoState.scenario.push({
        type: 'interference',
        person: name,
        helped: helped.name,
        intType: intType,
        text: `🏃 <strong>INTERFÉRENCE !</strong> ${texts[intType]}`,
        time: new Date().toLocaleTimeString()
    });
    
    addPromoComment(`🏃 INTERFÉRENCE ! ${texts[intType]}`);
    renderPromoInterface();
    checkForDominance();
};

// ============================================
// VÉRIFICATION DE DOMINANCE / FIN
// ============================================

function checkForDominance() {
    const active = PromoState.participants.filter(p => p.advantage > 0);
    
    // Vérifier si quelqu'un est à 0 (K.O.)
    const ko = PromoState.participants.find(p => p.advantage <= 0);
    if (ko) {
        addPromoComment(`💀 ${ko.name} est K.O. !`);
    }
    
    // Vérifier si un seul reste actif (victoire par élimination)
    if (active.length === 1 && PromoState.participants.length > 1) {
        setTimeout(() => {
            if (confirm(`${active[0].name} est le dernier debout ! Terminer le segment ?`)) {
                declareWinner(active[0]);
            }
        }, 500);
        return;
    }
    
    // Vérifier domination totale (100%)
    const dominant = PromoState.participants.find(p => p.advantage >= 100);
    if (dominant) {
        setTimeout(() => {
            if (confirm(`${dominant.name} domine totalement ! Terminer le segment ?`)) {
                declareWinner(dominant);
            }
        }, 500);
    }
}

function endSegment() {
    if (PromoState.segmentEnded) return;
    
    const sorted = [...PromoState.participants].sort((a, b) => b.advantage - a.advantage);
    const winner = sorted[0];
    const runnerUp = sorted[1];
    
    // Si écart >= 15%, victoire claire
    if (!runnerUp || winner.advantage - runnerUp.advantage >= 15) {
        declareWinner(winner);
    } else {
        // Segment serré
        showTieBreaker(sorted);
    }
}

function showTieBreaker(sorted) {
    const modal = getOrCreateModal('tieBreakerModal', `
        <div class="modal-overlay tie-modal" id="tieBreakerModal">
            <div class="modal-content tie-modal-content">
                <div class="tie-header">
                    <i class="fas fa-scale-balanced"></i>
                    <h2>SEGMENT SERRÉ !</h2>
                    <p>Le segment est très disputé. Qui a vraiment gagné ?</p>
                </div>
                
                <div class="tie-scores">
                    ${sorted.map(p => `
                        <div class="tie-participant" onclick="declareWinnerById('${p.id}')">
                            <div class="tie-photo">
                                ${p.photo ? `<img src="${p.photo}" alt="${p.name}">` : '<i class="fas fa-user"></i>'}
                            </div>
                            <h4>${p.name}</h4>
                            <span class="tie-score">${Math.round(p.advantage)}%</span>
                        </div>
                    `).join('')}
                </div>
                
                <div class="tie-options">
                    <button class="tie-btn" onclick="declareDraw()">
                        <i class="fas fa-handshake"></i> Égalité / Pas de vainqueur
                    </button>
                </div>
            </div>
        </div>
    `);
    
    modal.classList.add('active');
}

window.declareWinnerById = function(id) {
    document.getElementById('tieBreakerModal')?.classList.remove('active');
    const winner = PromoState.participants.find(p => p.id === id);
    if (winner) declareWinner(winner);
};

window.declareDraw = function() {
    document.getElementById('tieBreakerModal')?.classList.remove('active');
    showDrawScreen();
};

function declareWinner(winner) {
    PromoState.segmentEnded = true;
    PromoState.winner = winner;
    
    PromoState.scenario.push({
        type: 'result',
        winner: winner.name,
        text: `🏆 <strong class="winner-text">${winner.name} REMPORTE LE SEGMENT !</strong>`,
        time: new Date().toLocaleTimeString()
    });
    
    renderScenario();
    showVictoryScreen(winner);
}

// ============================================
// ÉCRAN DE VICTOIRE
// ============================================

function showVictoryScreen(winner) {
    const overlay = document.createElement('div');
    overlay.className = 'promo-victory-overlay';
    overlay.id = 'promoVictoryOverlay';
    
    // Calculer les stats
    const loser = PromoState.participants.filter(p => p.id !== winner.id).sort((a, b) => b.advantage - a.advantage)[0];
    
    overlay.innerHTML = `
        <div class="promo-victory-content">
            <div class="victory-pyro"></div>
            
            <div class="victory-badge">
                <i class="fas fa-microphone"></i>
                <span>VAINQUEUR</span>
            </div>
            
            <div class="winner-showcase">
                <div class="winner-photo-large">
                    ${winner.photo ? `<img src="${winner.photo}" alt="${winner.name}">` : '<i class="fas fa-user"></i>'}
                </div>
                <h1 class="winner-name">${winner.name}</h1>
                <p class="winner-nickname">${winner.nickname}</p>
                <div class="winner-score">${Math.round(winner.advantage)}%</div>
            </div>
            
            <div class="segment-summary">
                <h3><i class="fas fa-chart-bar"></i> Résumé du segment</h3>
                <div class="summary-grid">
                    <div class="summary-item">
                        <span class="summary-value">${PromoState.stats.totalActions}</span>
                        <span class="summary-label">Actions totales</span>
                    </div>
                    <div class="summary-item">
                        <span class="summary-value">${PromoState.stats.physicalActions}</span>
                        <span class="summary-label">Actions physiques</span>
                    </div>
                    <div class="summary-item">
                        <span class="summary-value">${PromoState.stats.verbalDuels}</span>
                        <span class="summary-label">Échanges verbaux</span>
                    </div>
                    <div class="summary-item">
                        <span class="summary-value">${PromoState.stats.bigMoments}</span>
                        <span class="summary-label">Moments clés</span>
                    </div>
                </div>
            </div>
            
            <div class="final-standings">
                <h3><i class="fas fa-trophy"></i> Classement final</h3>
                <div class="standings-list">
                    ${[...PromoState.participants].sort((a, b) => b.advantage - a.advantage).map((p, i) => `
                        <div class="standing-item ${p.id === winner.id ? 'winner' : ''} ${p.advantage <= 0 ? 'ko' : ''}">
                            <span class="standing-rank">${i + 1}</span>
                            <span class="standing-name">${p.name}</span>
                            <span class="standing-score">${Math.round(p.advantage)}%</span>
                            ${i === 0 ? '<i class="fas fa-crown"></i>' : ''}
                            ${p.advantage <= 0 ? '<span class="ko-tag">K.O.</span>' : ''}
                        </div>
                    `).join('')}
                </div>
            </div>
            
            <div class="victory-actions">
                <button class="victory-btn secondary" onclick="continueSegment()">
                    <i class="fas fa-redo"></i> Continuer
                </button>
                <button class="victory-btn primary" onclick="newSegment()">
                    <i class="fas fa-plus"></i> Nouveau Segment
                </button>
                <button class="victory-btn" onclick="exportScenario()">
                    <i class="fas fa-download"></i> Exporter
                </button>
            </div>
        </div>
    `;
    
    document.body.appendChild(overlay);
    setTimeout(() => overlay.classList.add('active'), 10);
    
    // Effet de confettis
    triggerVictoryEffect();
}

function showDrawScreen() {
    PromoState.segmentEnded = true;
    
    PromoState.scenario.push({
        type: 'result',
        text: `⚖️ <strong class="draw-text">SEGMENT DISPUTÉ - Pas de vainqueur clair !</strong>`,
        time: new Date().toLocaleTimeString()
    });
    
    renderScenario();
    
    const overlay = document.createElement('div');
    overlay.className = 'promo-victory-overlay draw';
    overlay.id = 'promoVictoryOverlay';
    
    const sorted = [...PromoState.participants].sort((a, b) => b.advantage - a.advantage);
    
    overlay.innerHTML = `
        <div class="promo-victory-content draw-content">
            <div class="victory-badge draw">
                <i class="fas fa-scale-balanced"></i>
                <span>ÉGALITÉ</span>
            </div>
            
            <h1>Segment disputé !</h1>
            <p>Aucun participant n'a clairement dominé ce segment.</p>
            
            <div class="draw-participants">
                ${sorted.map(p => `
                    <div class="draw-participant">
                        <div class="draw-photo">
                            ${p.photo ? `<img src="${p.photo}" alt="${p.name}">` : '<i class="fas fa-user"></i>'}
                        </div>
                        <h4>${p.name}</h4>
                        <span>${Math.round(p.advantage)}%</span>
                    </div>
                `).join('')}
            </div>
            
            <div class="victory-actions">
                <button class="victory-btn secondary" onclick="continueSegment()">
                    <i class="fas fa-redo"></i> Continuer
                </button>
                <button class="victory-btn primary" onclick="newSegment()">
                    <i class="fas fa-plus"></i> Nouveau
                </button>
            </div>
        </div>
    `;
    
    document.body.appendChild(overlay);
    setTimeout(() => overlay.classList.add('active'), 10);
}

window.continueSegment = function() {
    document.getElementById('promoVictoryOverlay')?.remove();
    PromoState.segmentEnded = false;
    renderPromoInterface();
    addPromoComment("⏯️ Le segment continue !");
};

window.newSegment = function() {
    document.getElementById('promoVictoryOverlay')?.remove();
    document.getElementById('promo-screen').classList.remove('active');
    document.getElementById('promo-setup-screen').classList.add('active');
};

// ============================================
// SCÉNARIO / SCRIPT
// ============================================

function renderScenario() {
    const container = document.getElementById('promoScenarioContent');
    if (!container) return;
    
    if (PromoState.scenario.length === 0) {
        container.innerHTML = '<p class="empty-scenario"><i class="fas fa-scroll"></i> Le script apparaîtra ici...</p>';
        return;
    }
    
    container.innerHTML = PromoState.scenario.map((item, i) => {
        const icons = { 
            action: 'fa-comment', 
            reaction: 'fa-reply', 
            crowd: 'fa-users', 
            result: 'fa-trophy',
            surprise: 'fa-user-ninja',
            interference: 'fa-person-running'
        };
        
        const typeClass = item.type === 'result' ? 'result' : 
                         item.type === 'surprise' || item.type === 'interference' ? 'special' :
                         item.category === 'physical' ? 'physical' : '';
        
        return `
            <div class="scenario-line ${item.type} ${typeClass}">
                <span class="scenario-number">${i + 1}</span>
                <i class="fas ${icons[item.type] || 'fa-circle'}"></i>
                <div class="scenario-text">
                    ${item.text}
                    <small>${item.time}</small>
                </div>
            </div>
        `;
    }).join('');
    
    container.scrollTop = container.scrollHeight;
}

function undoLastAction() {
    if (PromoState.scenario.length === 0) return;
    
    // Retirer le dernier élément
    const removed = PromoState.scenario.pop();
    
    // Note: Idéalement on devrait aussi annuler les effets sur l'avantage
    // mais c'est complexe, donc on laisse un message
    addPromoComment("↩️ Dernière action annulée (note: les scores ne sont pas réinitialisés)");
    renderScenario();
}

function exportScenario() {
    if (PromoState.scenario.length === 0) {
        alert('Le script est vide !');
        return;
    }
    
    const locations = { 'ring': 'Sur le Ring', 'backstage': 'Backstage', 'entrance': 'Rampe', 'office': 'Bureau GM', 'parking': 'Parking', 'locker': 'Vestiaire' };
    const types = { 'solo': 'Promo Solo', 'confrontation': 'Confrontation', 'interview': 'Interview', 'contract': 'Signature', 'celebration': 'Célébration', 'multi': 'Segment Multi' };
    
    let text = '╔══════════════════════════════════════════════════╗\n';
    text += '║           SCRIPT DE SEGMENT PROMO                ║\n';
    text += '╚══════════════════════════════════════════════════╝\n\n';
    
    text += `📍 Type: ${types[PromoState.segmentType] || 'Segment'}\n`;
    text += `📍 Lieu: ${locations[PromoState.location] || 'Ring'}\n`;
    text += `👥 Participants:\n`;
    PromoState.participants.forEach(p => {
        text += `   • ${p.name} (${p.type}) - Score final: ${Math.round(p.advantage)}%\n`;
    });
    
    if (PromoState.winner) {
        text += `\n🏆 VAINQUEUR: ${PromoState.winner.name}\n`;
    }
    
    text += '\n─────────────────────────────────────────────────────\n';
    text += '                    DÉROULEMENT\n';
    text += '─────────────────────────────────────────────────────\n\n';
    
    PromoState.scenario.forEach((item, i) => {
        const cleanText = item.text.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ');
        text += `${String(i + 1).padStart(3, '0')}. [${item.time}] ${cleanText}\n`;
    });
    
    text += '\n─────────────────────────────────────────────────────\n';
    text += '                   STATISTIQUES\n';
    text += '─────────────────────────────────────────────────────\n';
    text += `• Actions totales: ${PromoState.stats.totalActions}\n`;
    text += `• Actions physiques: ${PromoState.stats.physicalActions}\n`;
    text += `• Échanges verbaux: ${PromoState.stats.verbalDuels}\n`;
    text += `• Moments clés: ${PromoState.stats.bigMoments}\n`;
    text += `• Réactions foule: ${PromoState.stats.crowdReactions}\n`;
    
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `promo_script_${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    
    addPromoComment("📥 Script exporté !");
}

// ============================================
// EFFETS VISUELS
// ============================================

function triggerImpactEffect() {
    const flash = document.createElement('div');
    flash.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(255,255,255,0.3);pointer-events:none;z-index:9999;animation:flashOut 0.15s ease-out forwards;';
    document.body.appendChild(flash);
    setTimeout(() => flash.remove(), 150);
}

function triggerDramaticEffect() {
    const flash = document.createElement('div');
    flash.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:linear-gradient(45deg,rgba(231,76,60,0.4),rgba(155,89,182,0.4));pointer-events:none;z-index:9999;animation:dramaticFlash 0.5s ease-out forwards;';
    document.body.appendChild(flash);
    setTimeout(() => flash.remove(), 500);
}

function triggerSurpriseEffect() {
    const flash = document.createElement('div');
    flash.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(241,196,15,0.5);pointer-events:none;z-index:9999;animation:surpriseFlash 0.3s ease-out forwards;';
    document.body.appendChild(flash);
    setTimeout(() => flash.remove(), 300);
    
    // Shake effect
    document.body.classList.add('shake');
    setTimeout(() => document.body.classList.remove('shake'), 300);
}

function triggerVictoryEffect() {
    // Confetti simulation
    for (let i = 0; i < 50; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti-piece';
        confetti.style.cssText = `
            position: fixed;
            width: 10px;
            height: 10px;
            background: ${['#f1c40f', '#e74c3c', '#3498db', '#2ecc71', '#9b59b6'][Math.floor(Math.random() * 5)]};
            left: ${Math.random() * 100}%;
            top: -20px;
            z-index: 10001;
            animation: confettiFall ${2 + Math.random() * 2}s ease-out forwards;
            transform: rotate(${Math.random() * 360}deg);
        `;
        document.body.appendChild(confetti);
        setTimeout(() => confetti.remove(), 4000);
    }
}

// ============================================
// UTILITAIRES
// ============================================

function getOrCreateModal(id, html) {
    let modal = document.getElementById(id);
    if (!modal) {
        document.body.insertAdjacentHTML('beforeend', html);
        modal = document.getElementById(id);
    }
    return modal;
}

function addPromoComment(text) {
    const el = document.getElementById('promoCommentaryText');
    if (el) {
        el.style.animation = 'none';
        el.offsetHeight; // Trigger reflow
        el.style.animation = 'commentSlide 0.3s ease-out';
        el.textContent = text;
    }
}

// Add CSS animations dynamically
const styleSheet = document.createElement('style');
styleSheet.textContent = `
    @keyframes flashOut { to { opacity: 0; } }
    @keyframes dramaticFlash { 0% { opacity: 1; } 100% { opacity: 0; } }
    @keyframes surpriseFlash { 0% { opacity: 1; transform: scale(1); } 100% { opacity: 0; transform: scale(1.1); } }
    @keyframes confettiFall { 
        0% { transform: translateY(0) rotate(0deg); opacity: 1; }
        100% { transform: translateY(100vh) rotate(720deg); opacity: 0; }
    }
    @keyframes commentSlide { 0% { transform: translateY(10px); opacity: 0; } 100% { transform: translateY(0); opacity: 1; } }
    .shake { animation: shake 0.3s ease-in-out; }
    @keyframes shake { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-10px); } 75% { transform: translateX(10px); } }
`;
document.head.appendChild(styleSheet);

console.log('🎤 Wrestling Manager - Promo System v4.0 (Ultra-Fluide) loaded!');
