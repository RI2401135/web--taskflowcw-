const countdownDisplay = document.getElementById('countdown');
const countdownMessage = document.getElementById('countdown-message');

let remainingSeconds = 0;
let countdownLoaded = false;

function showCountdown() {
    if (!countdownLoaded) {
        return;
    }

    if (remainingSeconds <= 0) {
        countdownDisplay.innerHTML = '';
        countdownMessage.textContent = 'Avengers: Doomsday is now releasing in Egypt!';
        return;
    }

    const days = Math.floor(remainingSeconds / 86400);
    const hours = Math.floor((remainingSeconds % 86400) / 3600);
    const minutes = Math.floor((remainingSeconds % 3600) / 60);
    const seconds = remainingSeconds % 60;

    countdownDisplay.innerHTML = `
        <div class="countdown-unit">
            <span class="countdown-number">${days}</span>
            <span class="countdown-label">Days</span>
        </div>
        <div class="countdown-unit">
            <span class="countdown-number">${hours}</span>
            <span class="countdown-label">Hours</span>
        </div>
        <div class="countdown-unit">
            <span class="countdown-number">${minutes}</span>
            <span class="countdown-label">Minutes</span>
        </div>
        <div class="countdown-unit">
            <span class="countdown-number">${seconds}</span>
            <span class="countdown-label">Seconds</span>
        </div>
    `;
}

async function loadCountdown() {
    try {
        const response = await fetch(`${API}/countdown`);
        if (!response.ok) {
            throw new Error('Could not load countdown.');
        }
        const data = await response.json();

        if (typeof data.remainingMilliseconds !== 'number') {
            throw new Error('Countdown response is invalid.');
        }

        remainingSeconds = Math.max(0, Math.floor(data.remainingMilliseconds / 1000));
        countdownLoaded = true;
        countdownMessage.textContent = `Release date: ${data.releaseDate} (${data.timezone})`;
        showCountdown();
    } catch (error) {
        if (!countdownLoaded) {
            countdownDisplay.textContent = 'Countdown is temporarily unavailable.';
            countdownMessage.textContent = '';
        }
    }
}

loadCountdown();

window.setInterval(() => {
    if (remainingSeconds > 0) {
        remainingSeconds -= 1;
    }
    showCountdown();
}, 1000);

window.setInterval(loadCountdown, 15000);
