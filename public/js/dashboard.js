// public/js/dashboard.js

document.addEventListener('DOMContentLoaded', async () => {
    App.protectPage();

    const welcomeName = document.getElementById('welcome-name');
    const statPlans = document.getElementById('stat-plans');
    const statExercises = document.getElementById('stat-exercises');
    const statDays = document.getElementById('stat-days');
    const weeklyOverviewList = document.getElementById('weekly-overview-list');

    try {
        // Fetch User Info
        const user = await App.apiCall('/auth/me');
        if (welcomeName) welcomeName.textContent = user.username;

        // Fetch Training Plans
        const plans = await App.apiCall('/training/plans');
        
        // Calculate Stats
        const activePlansCount = plans.length;
        let totalExercisesCount = 0;
        const activeDays = new Set();

        plans.forEach(plan => {
            totalExercisesCount += (plan.exercise_count || 0);
            activeDays.add(plan.day_of_week);
        });

        if (statPlans) statPlans.textContent = activePlansCount;
        if (statExercises) statExercises.textContent = totalExercisesCount;
        if (statDays) statDays.textContent = activeDays.size;

        // Render Weekly Overview
        if (weeklyOverviewList) {
            if (plans.length === 0) {
                weeklyOverviewList.innerHTML = '<p class="text-muted">Keine aktiven Pläne für diese Woche.</p>';
            } else {
                const dayOrder = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
                
                // Sort plans by day of week
                const sortedPlans = [...plans].sort((a, b) => {
                    return dayOrder.indexOf(a.day_of_week) - dayOrder.indexOf(b.day_of_week);
                });

                weeklyOverviewList.innerHTML = sortedPlans.map(plan => `
                    <div class="overview-item glass-card mb-3 p-3 flex justify-between items-center">
                        <div>
                            <strong class="text-accent">${plan.day_of_week}</strong>
                            <h4 class="m-0">${plan.name}</h4>
                        </div>
                        <span class="badge">${plan.exercise_count || 0} Übungen</span>
                    </div>
                `).join('');
            }
        }

    } catch (error) {
        console.error('Failed to load dashboard:', error);
        if(error.message !== 'Nicht authentifiziert') {
            App.showToast('Fehler beim Laden des Dashboards', 'error');
        }
    }
});
