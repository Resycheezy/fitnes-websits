// public/js/training.js

document.addEventListener('DOMContentLoaded', () => {
    App.protectPage();

    const weekGrid = document.getElementById('week-grid');
    const newPlanBtn = document.getElementById('btn-new-plan');
    const planModal = document.getElementById('plan-modal');
    const planForm = document.getElementById('planForm');
    const closeModalBtns = document.querySelectorAll('.close-modal');
    
    const exerciseModal = document.getElementById('exercise-modal');
    const exerciseForm = document.getElementById('exerciseForm');

    let currentPlans = [];
    let editingPlanId = null;
    let currentPlanIdForExercise = null;
    let editingExerciseId = null;

    // Load Plans
    async function loadPlans() {
        try {
            currentPlans = await App.apiCall('/training/plans');
            renderWeekGrid();
        } catch (error) {
            console.error(error);
        }
    }

    function renderWeekGrid() {
        const days = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
        weekGrid.innerHTML = '';

        days.forEach(day => {
            const dayCol = document.createElement('div');
            dayCol.className = 'day-col';
            
            const dayHeader = document.createElement('h3');
            dayHeader.className = 'day-header';
            dayHeader.textContent = day;
            dayCol.appendChild(dayHeader);

            const dayPlans = currentPlans.filter(p => p.day_of_week === day);
            
            if (dayPlans.length === 0) {
                const emptyMsg = document.createElement('div');
                emptyMsg.className = 'empty-day text-muted';
                emptyMsg.textContent = 'Kein Plan';
                dayCol.appendChild(emptyMsg);
            } else {
                dayPlans.forEach(plan => {
                    const planCard = document.createElement('div');
                    planCard.className = 'plan-card glass-card';
                    planCard.innerHTML = `
                        <div class="plan-header flex justify-between items-center">
                            <h4 class="m-0 text-primary">${plan.name}</h4>
                            <div class="plan-actions">
                                <button class="btn-icon btn-edit" onclick="editPlan(${plan.id})" title="Bearbeiten">✏️</button>
                                <button class="btn-icon btn-delete" onclick="deletePlan(${plan.id})" title="Löschen">🗑️</button>
                            </div>
                        </div>
                        <p class="text-sm mt-2">${plan.description || ''}</p>
                        <div class="mt-3">
                            <button class="btn btn-outline btn-sm w-full" onclick="viewExercises(${plan.id})">
                                Übungen (${plan.exercise_count || 0}) ansehen
                            </button>
                        </div>
                        <div id="exercise-list-${plan.id}" class="exercise-list hidden mt-3"></div>
                    `;
                    dayCol.appendChild(planCard);
                });
            }

            weekGrid.appendChild(dayCol);
        });
    }

    // Modal Logic
    function openModal(modal) {
        modal.classList.add('show');
    }

    function closeModal(modal) {
        modal.classList.remove('show');
        if(modal.id === 'plan-modal') planForm.reset();
        if(modal.id === 'exercise-modal') exerciseForm.reset();
    }

    closeModalBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const modal = e.target.closest('.modal-overlay');
            closeModal(modal);
        });
    });

    newPlanBtn.addEventListener('click', () => {
        editingPlanId = null;
        document.getElementById('plan-modal-title').textContent = 'Neuer Trainingsplan';
        openModal(planModal);
    });

    // Plan CRUD
    planForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('planName').value;
        const day_of_week = document.getElementById('planDay').value;
        const description = document.getElementById('planDesc').value;

        try {
            if (editingPlanId) {
                await App.apiCall(`/training/plans/${editingPlanId}`, {
                    method: 'PUT',
                    body: JSON.stringify({ name, day_of_week, description })
                });
                App.showToast('Plan aktualisiert');
            } else {
                await App.apiCall('/training/plans', {
                    method: 'POST',
                    body: JSON.stringify({ name, day_of_week, description })
                });
                App.showToast('Plan erstellt');
            }
            closeModal(planModal);
            loadPlans();
        } catch (error) {
            App.showToast(error.message, 'error');
        }
    });

    window.editPlan = (id) => {
        const plan = currentPlans.find(p => p.id === id);
        if (!plan) return;
        editingPlanId = id;
        document.getElementById('plan-modal-title').textContent = 'Plan bearbeiten';
        document.getElementById('planName').value = plan.name;
        document.getElementById('planDay').value = plan.day_of_week;
        document.getElementById('planDesc').value = plan.description || '';
        openModal(planModal);
    };

    window.deletePlan = async (id) => {
        if (!confirm('Plan wirklich löschen? Alle zugehörigen Übungen werden ebenfalls entfernt.')) return;
        try {
            await App.apiCall(`/training/plans/${id}`, { method: 'DELETE' });
            App.showToast('Plan gelöscht');
            loadPlans();
        } catch (error) {
            App.showToast(error.message, 'error');
        }
    };

    // Exercise Logic
    window.viewExercises = async (planId) => {
        const listDiv = document.getElementById(`exercise-list-${planId}`);
        if (!listDiv.classList.contains('hidden')) {
            listDiv.classList.add('hidden');
            return;
        }

        try {
            const exercises = await App.apiCall(`/training/plans/${planId}/exercises`);
            
            let html = `<div class="exercise-items mb-3">`;
            if (exercises.length === 0) {
                html += `<p class="text-muted text-sm m-0">Noch keine Übungen vorhanden.</p>`;
            } else {
                exercises.forEach(ex => {
                    html += `
                        <div class="exercise-item glass-card p-2 mb-2">
                            <div class="flex justify-between items-center mb-1">
                                <strong>${ex.name}</strong>
                                <div>
                                    <button class="btn-icon text-sm" onclick="editExercise(${ex.id}, ${planId})" title="Bearbeiten">✏️</button>
                                    <button class="btn-icon text-sm" onclick="deleteExercise(${ex.id}, ${planId})" title="Löschen">🗑️</button>
                                </div>
                            </div>
                            <div class="text-sm text-muted">
                                ${ex.sets} Sätze x ${ex.reps} Wdh. | ${ex.weight}kg | Pause: ${ex.rest_seconds}s
                            </div>
                        </div>
                    `;
                });
            }
            html += `</div>
            <button class="btn btn-accent btn-sm w-full" onclick="openExerciseModal(${planId})">+ Übung hinzufügen</button>
            `;
            
            listDiv.innerHTML = html;
            listDiv.classList.remove('hidden');

            // Store exercises globally for editing
            window._currentExercises = window._currentExercises || {};
            window._currentExercises[planId] = exercises;

        } catch (error) {
            App.showToast(error.message, 'error');
        }
    };

    window.openExerciseModal = (planId) => {
        currentPlanIdForExercise = planId;
        editingExerciseId = null;
        document.getElementById('exercise-modal-title').textContent = 'Neue Übung';
        openModal(exerciseModal);
    };

    window.editExercise = (exerciseId, planId) => {
        const exercises = window._currentExercises[planId];
        const ex = exercises.find(e => e.id === exerciseId);
        if (!ex) return;

        currentPlanIdForExercise = planId;
        editingExerciseId = exerciseId;
        document.getElementById('exercise-modal-title').textContent = 'Übung bearbeiten';
        document.getElementById('exName').value = ex.name;
        document.getElementById('exSets').value = ex.sets;
        document.getElementById('exReps').value = ex.reps;
        document.getElementById('exWeight').value = ex.weight;
        document.getElementById('exRest').value = ex.rest_seconds;
        
        openModal(exerciseModal);
    };

    window.deleteExercise = async (exerciseId, planId) => {
        if (!confirm('Übung wirklich löschen?')) return;
        try {
            await App.apiCall(`/training/exercises/${exerciseId}`, { method: 'DELETE' });
            App.showToast('Übung gelöscht');
            // Refresh plan and exercises
            await loadPlans();
            setTimeout(() => viewExercises(planId), 100);
        } catch (error) {
            App.showToast(error.message, 'error');
        }
    };

    exerciseForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const payload = {
            name: document.getElementById('exName').value,
            sets: parseInt(document.getElementById('exSets').value),
            reps: parseInt(document.getElementById('exReps').value),
            weight: parseFloat(document.getElementById('exWeight').value),
            rest_seconds: parseInt(document.getElementById('exRest').value)
        };

        try {
            if (editingExerciseId) {
                await App.apiCall(`/training/exercises/${editingExerciseId}`, {
                    method: 'PUT',
                    body: JSON.stringify(payload)
                });
                App.showToast('Übung aktualisiert');
            } else {
                await App.apiCall(`/training/plans/${currentPlanIdForExercise}/exercises`, {
                    method: 'POST',
                    body: JSON.stringify(payload)
                });
                App.showToast('Übung hinzugefügt');
            }
            closeModal(exerciseModal);
            await loadPlans();
            setTimeout(() => viewExercises(currentPlanIdForExercise), 100);
        } catch (error) {
            App.showToast(error.message, 'error');
        }
    });

    // Initial load
    loadPlans();
});
