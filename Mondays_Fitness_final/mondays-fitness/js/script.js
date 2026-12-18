'use strict';

const plans = {
    basic: '$25/month - 24/7 access',
    premium: '$40/month - gym access and classes',
    student: '$20/month - student verification needed'
};
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function getDate(text) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(text || '')) return null;
    const [year, month, day] = text.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    return date.getFullYear() === year && date.getMonth() === month - 1 &&
        date.getDate() === day ? date : null;
}

function dateText(date) {
    return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') +
        '-' + String(date.getDate()).padStart(2, '0');
}

function addDays(date, days) {
    const result = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    result.setDate(result.getDate() + days);
    return result;
}

function startOfWeek(date) {
    return addDays(date, -((date.getDay() + 6) % 7));
}

function setupForm() {
    const form = document.getElementById('registration-form');
    if (!form) return;

    const ageField = document.getElementById('member-age');
    const planField = document.getElementById('member-plan');
    const guardianArea = document.getElementById('guardian-area');
    const message = document.getElementById('form-message');

    const fieldErrors = {
        'member-name': 'name-error',
        'member-email': 'email-error',
        'member-phone': 'phone-error',
        'member-age': 'age-error',
        'member-birthday': 'birthday-error',
        'member-plan': 'plan-error',
        'member-goal': 'goal-error',
        'member-time': 'time-error',
        'home-location': 'location-error',
        'member-terms': 'terms-error',
        'guardian-confirm': 'guardian-error'
    };

    function field(id) {
        return document.getElementById(id);
    }

    function error(id, text) {
        field(id).classList.add('invalid');
        field(id).setAttribute('aria-invalid', 'true');
        field(fieldErrors[id]).textContent = text;
        return false;
    }

    function showGuardian() {
        const age = Number(ageField.value);
        guardianArea.hidden = !(age >= 15 && age <= 17 && ageField.value.trim() !== '');
        if (guardianArea.hidden) field('guardian-confirm').checked = false;
    }

    function showPlan() {
        field('plan-details').textContent = plans[planField.value] || 'Choose a plan to view its benefits.';
    }

    ageField.addEventListener('input', showGuardian);
    planField.addEventListener('change', showPlan);

    form.addEventListener('submit', function (event) {
        event.preventDefault();
        showGuardian();
        let valid = true;

        for (const id in fieldErrors) {
            field(id).classList.remove('invalid');
            field(id).removeAttribute('aria-invalid');
            field(fieldErrors[id]).textContent = '';
        }

        const name = field('member-name').value.trim();
        const email = field('member-email').value.trim();
        const phone = field('member-phone').value.replace(/\D/g, '');
        const ageString = ageField.value.trim();
        const age = Number(ageString);
        const birthday = getDate(field('member-birthday').value);
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

        if (name.length < 2) valid = error('member-name', 'Enter your full name.');
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) valid = error('member-email', 'Enter a valid email.');
        if (phone.length !== 10) valid = error('member-phone', 'Enter a 10-digit phone number.');

        if (!/^\d+$/.test(ageString)) valid = error('member-age', 'Enter your age as a whole number.');
        else if (age < 15) valid = error('member-age', 'You must be 15 or older.');
        else if (age > 110) valid = error('member-age', '1860 years old? You might be older than the gym!');
        else if (age < 18 && !field('guardian-confirm').checked) {
            valid = error('guardian-confirm', 'A parent or guardian needs to come with you.');
        }

        if (!birthday || birthday > today) {
            valid = error('member-birthday', 'Enter a valid birthday.');
        } else {
            let realAge = today.getFullYear() - birthday.getFullYear();
            if (today.getMonth() < birthday.getMonth() ||
                (today.getMonth() === birthday.getMonth() && today.getDate() < birthday.getDate())) realAge--;
            if (realAge !== age) valid = error('member-birthday', 'Birthday and age do not match.');
        }

        if (!plans[planField.value]) valid = error('member-plan', 'Choose a plan.');
        if (!field('member-goal').value) valid = error('member-goal', 'Choose a goal.');
        if (!field('member-time').value) valid = error('member-time', 'Choose a time.');
        if (!field('home-location').value) valid = error('home-location', 'Choose a location.');
        if (!field('member-terms').checked) valid = error('member-terms', 'You must agree to the policies.');

        message.className = valid ? 'status-message success' : 'status-message error';
        message.textContent = valid
            ? 'Registration form looks good! This is a sample website, so nothing was submitted.'
            : 'Please correct the fields marked above.';
    });

    form.addEventListener('reset', function () {
        guardianArea.hidden = true;
        field('plan-details').textContent = 'Choose a plan to view its benefits.';
        message.textContent = '';
        for (const id in fieldErrors) {
            field(id).classList.remove('invalid');
            field(id).removeAttribute('aria-invalid');
            field(fieldErrors[id]).textContent = '';
        }
    });
}

function setupTracker() {
    const addButton = document.getElementById('add-visit');
    if (!addButton) return;

    const input = document.getElementById('visit-date');
    const message = document.getElementById('tracker-message');
    const key = 'mondaysFitnessVisits_v1';
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    input.value = dateText(today);
    input.max = dateText(today);

    let visits = [];
    try {
        const saved = JSON.parse(localStorage.getItem(key) || '[]');
        if (Array.isArray(saved)) {
            visits = saved.filter(day => getDate(day) && getDate(day) <= today).slice(0, 5000);
        }
    } catch (err) {
        visits = [];
    }

    function save() {
        try { localStorage.setItem(key, JSON.stringify(visits)); }
        catch (err) { note('Visits could not be saved on this browser.', true); }
    }

    function note(text, bad = false) {
        message.textContent = text;
        message.className = bad ? 'status-message error' : 'status-message success';
    }

    function count(start, end) {
        let total = 0;
        for (const day of visits) {
            if (day >= dateText(start) && day <= dateText(end)) total++;
        }
        return total;
    }

    function monthStart(date) { return new Date(date.getFullYear(), date.getMonth(), 1); }
    function monthEnd(date) { return new Date(date.getFullYear(), date.getMonth() + 1, 0); }

    function bestAndWorst(list, bestId, worstId) {
        let best = list[0];
        let worst = list[0];
        for (const item of list) {
            if (item.total > best.total) best = item;
            if (item.total < worst.total) worst = item;
        }
        document.getElementById(bestId).textContent = best.label + ' (' + best.total + ')';
        document.getElementById(worstId).textContent = worst.label + ' (' + worst.total + ')';
    }

    function update() {
        const week = startOfWeek(today);
        document.getElementById('weekly-count').textContent = count(week, today);
        document.getElementById('monthly-count').textContent = count(monthStart(today), today);
        document.getElementById('yearly-count').textContent = count(new Date(today.getFullYear(), 0, 1), today);
        document.getElementById('four-year-count').textContent = count(new Date(today.getFullYear() - 3, 0, 1), today);

        const thisWeek = count(week, today);
        let encouragement = 'Record your first gym visit to get started.';
        if (visits.length && thisWeek === 0) encouragement = 'Try to get to the gym this week!';
        else if (thisWeek > 0 && thisWeek < 3) encouragement = 'Good start this week!';
        else if (thisWeek >= 3) encouragement = 'Great job showing up this week!';
        document.getElementById('motivation-message').textContent = encouragement;

        const chart = document.getElementById('monthly-chart');
        chart.replaceChildren();
        const recentMonths = [];
        for (let i = 5; i >= 0; i--) {
            const date = new Date(today.getFullYear(), today.getMonth() - i, 1);
            const end = monthEnd(date) > today ? today : monthEnd(date);
            recentMonths.push({ label: months[date.getMonth()] + ' ' + date.getFullYear(),
                                total: count(date, end) });
        }
        const max = Math.max(1, ...recentMonths.map(m => m.total));
        for (const month of recentMonths) {
            const column = document.createElement('div');
            column.className = 'bar-column';
            const number = document.createElement('span');
            number.className = 'bar-count';
            number.textContent = month.total;
            const bar = document.createElement('div');
            bar.className = 'bar';
            bar.style.height = Math.max(4, Math.round(month.total / max * 115)) + 'px';
            const label = document.createElement('span');
            label.className = 'bar-label';
            label.textContent = month.label;
            column.append(number, bar, label);
            chart.appendChild(column);
        }
        chart.setAttribute('aria-label', recentMonths.map(m => m.label + ': ' + m.total).join(', '));

        const weeks = [];
        for (let i = 7; i >= 0; i--) {
            const start = addDays(week, -i * 7);
            const end = addDays(start, 6);
            weeks.push({ label: (start.getMonth() + 1) + '/' + start.getDate(),
                         total: count(start, end > today ? today : end) });
        }
        const monthList = [];
        for (let i = 11; i >= 0; i--) {
            const start = new Date(today.getFullYear(), today.getMonth() - i, 1);
            const end = monthEnd(start);
            monthList.push({ label: months[start.getMonth()] + ' ' + start.getFullYear(),
                             total: count(start, end > today ? today : end) });
        }
        const years = [];
        for (let year = today.getFullYear() - 3; year <= today.getFullYear(); year++) {
            years.push({ label: String(year), total: count(new Date(year, 0, 1),
                year === today.getFullYear() ? today : new Date(year, 11, 31)) });
        }
        bestAndWorst(weeks, 'best-week', 'worst-week');
        bestAndWorst(monthList, 'best-month', 'worst-month');
        bestAndWorst(years, 'best-year', 'worst-year');

        const list = document.getElementById('recent-visits');
        list.replaceChildren();
        const recent = visits.slice().sort().reverse().slice(0, 12);
        if (!recent.length) recent.push(null);
        for (const day of recent) {
            const item = document.createElement('li');
            item.textContent = day ? getDate(day).toLocaleDateString('en-US') : 'No visits recorded yet.';
            list.appendChild(item);
        }
    }

    addButton.addEventListener('click', function () {
        const date = getDate(input.value);
        if (!date || date > today) return note('Choose a real date, not a future date.', true);
        if (visits.length >= 5000) return note('Too many visits have been saved.', true);
        visits.push(dateText(date));
        save();
        update();
        note('Gym visit added for ' + input.value + '.');
    });

    document.getElementById('remove-visit').addEventListener('click', function () {
        if (!visits.length) return note('There are no visits to remove.', true);
        visits.pop();
        save();
        update();
        note('Last visit removed.');
    });

    document.getElementById('clear-visits').addEventListener('click', function () {
        if (!visits.length) return note('No visits to clear.', true);
        if (!confirm('Clear all saved visits?')) return;
        visits = [];
        save();
        update();
        note('Visits cleared.');
    });

    document.getElementById('load-samples').addEventListener('click', function () {
        const daysAgo = [0, 1, 3, 5, 8, 12, 15, 20, 26, 32, 39, 42,
                         53, 60, 72, 90, 122, 145, 210, 330, 390, 510, 750, 910];
        for (const days of daysAgo) visits.push(dateText(addDays(today, -days)));
        save();
        update();
        note('Sample visits added.');
    });

    update();
}

setupForm();
setupTracker();
