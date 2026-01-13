document.addEventListener('DOMContentLoaded', function () {

    // --- Drag & Drop File Upload ---
    const dropZones = document.querySelectorAll('.upload-zone');

    dropZones.forEach(zone => {
        const input = zone.querySelector('input[type="file"]');

        // Trigger file input click
        zone.addEventListener('click', (e) => {
            if (e.target !== input) {
                input.click();
            }
        });

        input.addEventListener('change', () => {
            if (input.files.length > 0) {
                updateZoneState(zone, input.files[0]);
            }
        });

        // Drag events
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            zone.addEventListener(eventName, preventDefaults, false);
        });

        function preventDefaults(e) {
            e.preventDefault();
            e.stopPropagation();
        }

        ['dragenter', 'dragover'].forEach(eventName => {
            zone.addEventListener(eventName, () => zone.classList.add('dragover'), false);
        });

        ['dragleave', 'drop'].forEach(eventName => {
            zone.addEventListener(eventName, () => zone.classList.remove('dragover'), false);
        });

        zone.addEventListener('drop', (e) => {
            const dt = e.dataTransfer;
            const files = dt.files;
            input.files = files;
            updateZoneState(zone, files[0]);
        });
    });

    function updateZoneState(zone, file) {
        const icon = zone.querySelector('i');
        const text = zone.querySelector('h5');
        const subtext = zone.querySelector('p');

        icon.className = 'fas fa-check-circle fa-3x mb-3 text-success'; // Success color
        text.innerText = 'File Selected';
        text.classList.remove('fw-bold');
        text.classList.add('text-success', 'fw-bold');

        if (subtext) {
            subtext.innerText = file.name;
            subtext.classList.remove('text-secondary');
            subtext.classList.add('text-dark', 'fw-medium');
        }

        zone.style.background = 'rgba(16, 185, 129, 0.1)'; // Emerald/Success tint
        zone.style.borderColor = '#10b981';
    }

    // --- Loading State ---
    const form = document.getElementById('verificationForm');
    if (form) {
        form.addEventListener('submit', function () {
            // Create and append overlay
            const overlay = document.createElement('div');
            overlay.className = 'animate__animated animate__fadeIn';
            overlay.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(15, 23, 42, 0.85); /* Dark Slate overlay */
                backdrop-filter: blur(8px);
                z-index: 9999;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                color: white;
            `;

            overlay.innerHTML = `
                <div class="spinner-border text-info mb-4" role="status" style="width: 3rem; height: 3rem; border-width: 4px;"></div>
                <h3 class="fw-bold mb-2">Analyzing Content</h3>
                <p class="text-light opacity-75">Cross-referencing with global sources...</p>
            `;

            document.body.appendChild(overlay);
        });
    }

    // --- Toast Notifications (for errors/messages if any) ---
    // Placeholder for future use or Django messages integration
});

// --- Toggle Input Function (Global) ---
function toggleInput(type) {
    // Hide all input sections
    document.querySelectorAll('.input-section').forEach(el => {
        el.classList.add('d-none');
        el.classList.remove('animate__animated', 'animate__fadeIn');
    });

    // Show selected section
    const selected = document.getElementById('section-' + type);
    if (selected) {
        selected.classList.remove('d-none');
        selected.classList.add('animate__animated', 'animate__fadeIn');
    }
}
