document.addEventListener('DOMContentLoaded', () => {
    console.log('App loaded - full robust mode with worldwide features. Check for errors below.');

    // --- PWA Service Worker Registration ---
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('/service-worker.js')
                .then(registration => {
                    console.log('ServiceWorker registered: ', registration);
                })
                .catch(registrationError => {
                    console.log('ServiceWorker registration failed: ', registrationError);
                });
        });
    }
    // --- End PWA Service Worker Registration ---

    // Constants
    const STORAGE_KEY = 'citylink_locations'; // Base key; will append city for global
    const THEME_KEY = 'citylink_theme';
    const ONBOARDING_KEY = 'citylink_onboarding_shown';
    const USER_KEY = 'citylink_user';
    const EXPORT_COUNT_KEY = 'citylink_export_count';
    const defaultZoom = 13;
    const MAX_MARKERS = 200;
    // !!! CRITICAL SECURITY WARNING: Exposing API keys in client-side code is a major vulnerability.
    // For production, all API calls should be proxied through a secure backend server.
    // For this demo, ensure the key has strict HTTP referrer restrictions and consider using a temporary/revocable key.
    // FIX: Placeholder string now correctly 'YOUR_GEMINI_API_KEY_HERE'
    const GEMINI_API_KEY = 'AIzaSyCi-MNh7J9pSvZ0P6kRnuYd4mS-I9rcljQ';// <--- REPLACE THIS WITH YOUR ACTUAL GEMINI
    // Default starting map view if geolocation fails/is denied
    const DEFAULT_START_CITY_COORDS = [25.786, -80.189]; // Miami
    const DEFAULT_START_CITY_NAME = 'Miami';

    // Translations (EXPANDED for comprehensive multi-language support)
    const translations = {
        en: {
            headerTitle: 'CityLink 305',
            headerSubtitle: 'Robust reporting for smart city challenges worldwide',
            reportTitle: 'Report a New Location',
            fieldTitle: 'Title:',
            fieldDescription: 'Description:',
            fieldType: 'Type:',
            fieldUser: 'Your Name (Optional):',
            fieldLat: 'Latitude:',
            fieldLng: 'Longitude:',
            addReportButton: 'Add Report',
            reportedLocationsHeading: 'Reported Locations',
            searchPlaceholder: 'Search by title, user, or description...',
            filterAllTypes: 'All Types',
            toggleDarkMode: 'Toggle Dark Mode',
            centerOnLocation: 'Center on My Location',
            toggleHeatmap: 'Toggle Heatmap',
            aiSuggest: 'AI Suggestion (Gemini)',
            login: 'Login (Demo)',
            loggedInAs: 'Logged in as: ',
            citySearchPlaceholder: 'Search for a city...',
            citySearchGo: 'Go',
            showMyReportsOnly: 'Show My Reports Only',
            showAllReports: 'Show All Reports',
            loadGlobalData: 'Load Global Data',
            clearData: 'Clear All Data',
            exportData: 'Export Reports',
            importData: 'Import Reports',
            analyticsHeading: 'Analytics & Problem Solving',
            helpText: 'How it solves problems: Reports highlight gaps in Miami\'s infrastructure (e.g., few EV chargers in an area). Export and share with city officials for real change!',
            editViewReport: 'Edit/View Report',
            saveChanges: 'Save Changes',
            zoomToLocation: 'Zoom to Location',
            shareReport: 'Share Report',
            deleteReport: 'Delete Report',
            welcomeModalTitle: 'Welcome to CityLink 305!',
            welcomeModalP1: 'This app helps solve smart city challenges worldwide by letting you report and analyze urban resources like Wi-Fi or EV chargers in any city.',
            welcomeModalP2: 'Why put data? Your reports map gaps (e.g., no bike shares in a neighborhood), helping make cities more connected and sustainable globally!',
            welcomeModalP3: 'Click the map to report, search to view, and use AI for suggestions.',
            gotIt: 'Got It!',
            footerText: '&copy; 2025 CityLink 305 | Robust Build for 305 Hackathon - Now Worldwide!',
            noReportsYet: 'No reports yet. Click on the map to add one!',

            // Toast messages
            langSetTo: 'Language set to English',
            langSetToEs: 'Idioma establecido en Español',
            darkModeEnabled: 'Dark mode enabled',
            darkModeDisabled: 'Dark mode disabled',
            centeredOnLocation: 'Centered on your location',
            geolocationFailed: 'Geolocation failed - enable location services',
            geolocationNotSupported: 'Geolocation not supported',
            heatmapEnabled: 'Heatmap enabled',
            heatmapDisabled: 'Heatmap disabled',
            aiKeyMissing: 'Please add your Gemini API key in script.js', // FIX: More explicit message
            aiAddMoreReports: 'Add more reports for better AI suggestions',
            aiAPINotOK: 'AI suggestion failed - API response not OK',
            aiInvalidCoords: 'AI Suggestion: %s (Invalid coordinates - try again)', // FIX: Better message
            aiNoCoordsFound: 'AI Suggestion: %s (No coordinates found - response format issue)',
            aiFailed: 'AI suggestion failed - check API key/network/console',
            aiSuggestionTooFar: 'AI suggested location is too far from %s city center. Consider refining your prompt or providing more context.', // NEW
            loggedInAsUser: 'Logged in as %s',
            switchedToCity: 'Switched to %s',
            globalEVLoaded: 'Global EV data loaded',
            globalEVFailed: 'Failed to load global data',
            mapFailed: 'Map failed to load - check console/internet',
            maxMarkersReached: 'Max markers reached',
            fillAllFields: 'Fill all fields',
            reportAdded: 'Report added!',
            clearDataConfirm: 'Clear all data for this city?',
            dataCleared: 'Data cleared',
            exportLimitReached: 'Export limit reached - upgrade to premium',
            reportsExported: 'Reports exported',
            invalidFile: 'Invalid file - must be JSON',
            reportsImported: 'Reports imported',
            changesSaved: 'Changes saved',
            zoomedToLocation: 'Zoomed to exact location: (%s, %s)',
            shared: 'Shared!',
            sharingFailed: 'Sharing failed',
            copiedToClipboard: 'Copied to clipboard',
            deleteReportConfirm: 'Delete this report?',
            reportDeleted: 'Report deleted',
            loadingText: 'Loading robust map...',
            addingText: 'Adding...',
            thinkingText: 'Thinking...',
            importingText: 'Importing...',
            exportingText: 'Exporting...',
            savingText: 'Saving...',
            searchingCity: 'Searching for city...',
            cityNotFound: 'City "%s" not found. Please try another name.',
            failedToGeocode: 'Failed to find city. Please check spelling or try another.',
        },
        es: {
            headerTitle: 'CityLink 305',
            headerSubtitle: 'Informes robustos para desafíos de ciudades inteligentes en todo el mundo',
            reportTitle: 'Reportar una Nueva Ubicación',
            fieldTitle: 'Título:',
            fieldDescription: 'Descripción:',
            fieldType: 'Tipo:',
            fieldUser: 'Tu Nombre (Opcional):',
            fieldLat: 'Latitud:',
            fieldLng: 'Longitud:',
            addReportButton: 'Añadir Informe',
            reportedLocationsHeading: 'Ubicaciones Reportadas',
            searchPlaceholder: 'Buscar por título, usuario o descripción...',
            filterAllTypes: 'Todos los Tipos',
            toggleDarkMode: 'Alternar Modo Oscuro',
            centerOnLocation: 'Centrar en Mi Ubicación',
            toggleHeatmap: 'Alternar Mapa de Calor',
            aiSuggest: 'Sugerencia de IA (Gemini)',
            login: 'Iniciar Sesión (Demo)',
            loggedInAs: 'Sesión iniciada como: ',
            citySearchPlaceholder: 'Buscar una ciudad...',
            citySearchGo: 'Ir',
            showMyReportsOnly: 'Mostrar Solo Mis Informes',
            showAllReports: 'Mostrar Todos los Informes',
            loadGlobalData: 'Cargar Datos Globales',
            clearData: 'Borrar Todos los Datos',
            exportData: 'Exportar Informes',
            importData: 'Importar Informes',
            analyticsHeading: 'Análisis y Resolución de Problemas',
            helpText: 'Cómo resuelve problemas: Los informes resaltan las brechas en la infraestructura de Miami (por ejemplo, pocos cargadores de vehículos eléctricos en un área). ¡Exporta y comparte con los funcionarios de la ciudad para un cambio real!',
            editViewReport: 'Editar/Ver Informe',
            saveChanges: 'Guardar Cambios',
            zoomToLocation: 'Acercar a la Ubicación',
            shareReport: 'Compartir Informe',
            deleteReport: 'Eliminar Informe',
            welcomeModalTitle: '¡Bienvenido a CityLink 305!',
            welcomeModalP1: 'Esta aplicación ayuda a resolver los desafíos de las ciudades inteligentes en todo el mundo, permitiéndote informar y analizar recursos urbanos como Wi-Fi o EV cargadores en cualquier ciudad.',
            welcomeModalP2: '¿Por qué introducir datos? ¡Tus informes mapean las brechas (por ejemplo, no hay bicicletas compartidas en un barrio), ayudando a hacer las ciudades más conectadas y sostenibles a nivel mundial!',
            welcomeModalP3: 'Haz clic en el mapa para informar, busca para ver y usa la IA para sugerencias.',
            gotIt: '¡Entendido!',
            footerText: '&copy; 2025 CityLink 305 | Construcción Robusta para Hackathon 305 - ¡Ahora en todo el mundo!',
            noReportsYet: 'Aún no hay informes. ¡Haz clic en el mapa para añadir uno!',

            // Toast messages
            langSetTo: 'Language set to English',
            langSetToEs: 'Idioma establecido en Español',
            darkModeEnabled: 'Modo oscuro activado',
            darkModeDisabled: 'Modo oscuro desactivado',
            centeredOnLocation: 'Centrado en tu ubicación',
            geolocationFailed: 'Error de geolocalización - habilita los servicios de ubicación',
            geolocationNotSupported: 'Geolocalización no compatible',
            heatmapEnabled: 'Mapa de calor activado',
            heatmapDisabled: 'Mapa de calor desactivado',
            aiKeyMissing: 'Por favor, agrega tu clave API de Gemini en script.js',
            aiAddMoreReports: 'Agrega más informes para mejores sugerencias de IA',
            aiAPINotOK: 'Sugerencia de IA fallida - la respuesta de la API no es OK',
            aiInvalidCoords: 'Sugerencia de IA: %s (Coordenadas no válidas - intenta de nuevo)',
            aiNoCoordsFound: 'Sugerencia de IA: %s (No se encontraron coordenadas - problema de formato de respuesta)',
            aiFailed: 'Sugerencia de IA fallida - verifica la clave API/red/consola',
            aiSuggestionTooFar: 'La ubicación sugerida por la IA está demasiado lejos de %s. Considere refinar su solicitud o proporcionar más contexto.', // NEW
            loggedInAsUser: 'Sesión iniciada como %s',
            switchedToCity: 'Cambiado a %s',
            globalEVLoaded: 'Datos globales de VE cargados',
            globalEVFailed: 'No se pudieron cargar los datos globales',
            mapFailed: 'Error al cargar el mapa - verifique la consola/internet',
            maxMarkersReached: 'Máximo de marcadores alcanzado',
            fillAllFields: 'Rellena todos los campos',
            reportAdded: '¡Informe añadido!',
            clearDataConfirm: '¿Borrar todos los datos de esta ciudad?',
            dataCleared: 'Datos borrados',
            exportLimitReached: 'Límite de exportación alcanzado - actualiza a premium',
            reportsExported: 'Informes exportados',
            invalidFile: 'Archivo no válido - debe ser JSON',
            reportsImported: 'Informes importados',
            changesSaved: 'Cambios guardados',
            zoomedToLocation: 'Acercado a la ubicación exacta: (%s, %s)',
            shared: '¡Compartido!',
            sharingFailed: 'Error al compartir',
            copiedToClipboard: 'Copiado al portapapeles',
            deleteReportConfirm: '¿Eliminar este informe?',
            reportDeleted: 'Informe eliminado',
            loadingText: 'Cargando mapa robusto...',
            addingText: 'Añadiendo...',
            thinkingText: 'Pensando...',
            importingText: 'Importando...',
            exportingText: 'Exportando...',
            savingText: 'Guardando...',
            searchingCity: 'Buscando ciudad...',
            cityNotFound: 'Ciudad "%s" no encontrada. Por favor, intente con otro nombre.',
            failedToGeocode: 'No se pudo encontrar la ciudad. Verifique la ortografía o intente otra.',
        }
    };
    let currentLanguage = 'en';

    // State
    let map;
    let markers = [];
    let locations = [];
    let tempMarker = null;
    let isDarkMode = localStorage.getItem(THEME_KEY) === 'dark';
    let heatLayer = null;
    let chart = null;
    let currentUser = localStorage.getItem(USER_KEY) || 'Anonymous';
    let isHeatmapActive = false;
    let currentEditIndex = -1;
    let currentCity = localStorage.getItem('citylink_current_city') || DEFAULT_START_CITY_NAME; // Persist current city
    let currentCityCoords = JSON.parse(localStorage.getItem('citylink_current_city_coords')) || DEFAULT_START_CITY_COORDS; // Persist current city coords
    let showMyReportsOnly = false;
    let exportCount = parseInt(localStorage.getItem(EXPORT_COUNT_KEY) || '0', 10);

    // DOM Elements (cached for performance and readability)
    const loadingEl = document.getElementById('loading');
    const toastEl = document.getElementById('toast');
    const onboardingModal = document.getElementById('onboarding-modal');
    const reportModal = document.getElementById('report-modal');
    const citySearchInput = document.getElementById('city-search-input');
    const searchCityBtn = document.getElementById('search-city-btn');

    // Robust Helper: Show Toast (now uses translation keys)
    function showToast(key, type = 'success', ...args) {
        let message = translations[currentLanguage][key] || key; // Fallback to key if not found
        if (args.length > 0) {
            message = message.replace(/%s/g, () => args.shift()); // Replace placeholders
        }
        toastEl.textContent = message;
        toastEl.style.background = type === 'error' ? '#dc3545' : '#28a745';
        toastEl.style.display = 'block';
        setTimeout(() => toastEl.style.display = 'none', 3000);
        console.log(`Toast: ${message}`);
    }

    // Update Language
    function updateLanguage(lang) {
        currentLanguage = lang;
        document.querySelector('h1').textContent = translations[lang].headerTitle;
        document.querySelector('header p').textContent = translations[lang].headerSubtitle;
        document.querySelector('#sidebar h2:first-of-type').textContent = translations[lang].reportTitle;
        document.querySelector('label[for="title"]').textContent = translations[lang].fieldTitle;
        document.querySelector('label[for="description"]').textContent = translations[lang].fieldDescription;
        document.querySelector('label[for="type"]').textContent = translations[lang].fieldType;
        document.querySelector('label[for="user"]').textContent = translations[lang].fieldUser;
        document.querySelector('label[for="lat"]').textContent = translations[lang].fieldLat;
        document.querySelector('label[for="lng"]').textContent = translations[lang].fieldLng;
        document.getElementById('submit-button').textContent = translations[lang].addReportButton;
        document.querySelector('#sidebar h2:nth-of-type(2)').textContent = translations[lang].reportedLocationsHeading;
        document.getElementById('search-input').placeholder = translations[lang].searchPlaceholder;
        document.getElementById('type-filter').options[0].textContent = translations[lang].filterAllTypes;
        document.getElementById('my-reports-toggle').textContent = showMyReportsOnly ? translations[lang].showAllReports : translations[lang].showMyReportsOnly;
        document.getElementById('clear-data').textContent = translations[lang].clearData;
        document.getElementById('export-data').textContent = translations[lang].exportData;
        document.getElementById('import-data').textContent = translations[lang].importData;
        document.querySelector('#sidebar h2:nth-of-type(3)').textContent = translations[lang].analyticsHeading;
        document.querySelector('.help-text').textContent = translations[lang].helpText;

        document.getElementById('dark-mode-toggle').textContent = translations[lang].toggleDarkMode;
        document.getElementById('geolocate').textContent = translations[lang].centerOnLocation;
        document.getElementById('heatmap-toggle').textContent = translations[lang].toggleHeatmap;
        document.getElementById('ai-suggest').textContent = translations[lang].aiSuggest;
        document.getElementById('user-login').textContent = translations[lang].login;
        document.getElementById('global-data').textContent = translations[lang].loadGlobalData;

        // NEW: City search input and button
        citySearchInput.placeholder = translations[lang].citySearchPlaceholder;
        searchCityBtn.textContent = translations[lang].citySearchGo;

        // Language toggle button text should reflect the *next* language to switch to
        document.getElementById('language-toggle').textContent = lang === 'en' ? 'Español' : 'English'; 
        
        // Modal content
        document.getElementById('report-modal-title').textContent = translations[lang].editViewReport;
        document.getElementById('edit-title').placeholder = translations[lang].fieldTitle;
        document.getElementById('edit-description').placeholder = translations[lang].fieldDescription;
        document.getElementById('edit-user').placeholder = translations[lang].fieldUser;
        document.getElementById('modal-save').textContent = translations[lang].saveChanges;
        document.getElementById('modal-zoom').textContent = translations[lang].zoomToLocation;
        document.getElementById('modal-share').textContent = translations[lang].shareReport;
        document.getElementById('modal-delete').textContent = translations[lang].deleteReport;

        document.getElementById('onboarding-modal-title').textContent = translations[lang].welcomeModalTitle;
        document.querySelector('#onboarding-modal p:nth-of-type(1)').textContent = translations[lang].welcomeModalP1;
        // Handling bold text within a paragraph
        const onboardingP2 = document.querySelector('#onboarding-modal p:nth-of-type(2)');
        onboardingP2.innerHTML = `<b>${translations[lang].welcomeModalP2.split('?')[0]}?</b> ${translations[lang].welcomeModalP2.split('?')[1]}`;
        document.querySelector('#onboarding-modal p:nth-of-type(3)').textContent = translations[lang].welcomeModalP3;
        document.getElementById('onboarding-ok').textContent = translations[lang].gotIt;
        document.querySelector('footer p').innerHTML = translations[lang].footerText;

        showToast(lang === 'en' ? 'langSetTo' : 'langSetToEs');
    }

    // Load Locations (city-specific)
    function loadLocations(city) {
        const key = `${STORAGE_KEY}_${city.replace(/\s/g, '_')}`; // Use sanitized city name for key
        try {
            const data = localStorage.getItem(key);
            if (!data) {
                // For a new city, start with no data. If it's the known default, provide samples.
                if (city === DEFAULT_START_CITY_NAME) {
                    // FIX: Added more sample data points for better heatmap visibility
                    const sample = [
                        { title: 'FIU Wi-Fi Spot', description: 'Public Wi-Fi at campus', type: 'wifi', lat: DEFAULT_START_CITY_COORDS[0] + 0.01, lng: DEFAULT_START_CITY_COORDS[1] + 0.01, user: 'Sample User' },
                        { title: 'Downtown Bike Share', description: 'Bike rental station', type: 'bike', lat: DEFAULT_START_CITY_COORDS[0] - 0.01, lng: DEFAULT_START_CITY_COORDS[1] - 0.01, user: 'Sample User' },
                        { title: 'Midtown EV Charger', description: 'Fast charger for EVs', type: 'ev', lat: DEFAULT_START_CITY_COORDS[0] + 0.02, lng: DEFAULT_START_CITY_COORDS[1] - 0.005, user: 'Sample User' },
                        { title: 'Park Sustainability Hub', description: 'Recycling and green initiatives', type: 'sustain', lat: DEFAULT_START_CITY_COORDS[0] - 0.005, lng: DEFAULT_START_CITY_COORDS[1] + 0.02, user: 'Sample User' },
                        { title: 'Library Wi-Fi', description: 'Free Wi-Fi access at public library', type: 'wifi', lat: DEFAULT_START_CITY_COORDS[0] + 0.008, lng: DEFAULT_START_CITY_COORDS[1] - 0.015, user: 'Sample User' }
                    ];
                    localStorage.setItem(key, JSON.stringify(sample));
                    return sample;
                }
                return []; // No sample data for dynamically searched cities
            }
            return JSON.parse(data);
        } catch (error) {
            console.error('Load locations error:', error);
            showToast('Failed to load data - using empty list', 'error'); // Fallback to raw message, consider adding to translations
            return [];
        }
    }

    // Save Locations (city-specific)
    function saveLocations(newLocations, city) {
        const key = `${STORAGE_KEY}_${city.replace(/\s/g, '_')}`; // Use sanitized city name for key
        try {
            localStorage.setItem(key, JSON.stringify(newLocations));
            console.log('Data saved successfully for', city);
        } catch (error) {
            console.error('Save error:', error);
            showToast('Failed to save - check storage quota', 'error'); // Fallback to raw message, consider adding to translations
        }
    }

    // Add Marker (robust)
    function addMarker(location, isTemp = false) {
        console.log('Adding marker:', location);
        const marker = L.marker([location.lat, location.lng]).addTo(map)
            .bindPopup(`<b>${location.title}</b><br>${location.description || ''}<br>Type: ${location.type}<br>User: ${location.user || 'Anonymous'}`);
        if (!isTemp) markers.push(marker);
        return marker;
    }

    // Clear Markers
    function clearMarkers() {
        markers.forEach(marker => map.removeLayer(marker));
        markers = [];
    }

    // Render List (robust, with empty state)
    function renderLocationsList(filtered) {
        const list = document.getElementById('locations-list');
        list.innerHTML = '';
        if (filtered.length === 0) {
            const li = document.createElement('li');
            li.textContent = translations[currentLanguage].noReportsYet;
            li.style.fontStyle = 'italic';
            li.style.color = 'var(--text-color)';
            li.style.cursor = 'default';
            li.style.backgroundColor = 'transparent';
            list.appendChild(li);
        } else {
            filtered.forEach((loc, index) => {
                const li = document.createElement('li');
                li.textContent = `${loc.title} (${loc.type}) by ${loc.user || 'Anonymous'}`;
                li.tabIndex = 0; // Make list items focusable for keyboard navigation
                li.addEventListener('click', () => showReportModal(loc, index));
                li.addEventListener('keydown', (e) => { // Accessibility for keyboard
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        showReportModal(loc, index);
                    }
                });
                list.appendChild(li);
            });
        }
        console.log('List rendered with', filtered.length, 'items');
    }

    // Render Analytics (with graph)
    function renderAnalytics(filtered) {
        const counts = { wifi: 0, bike: 0, ev: 0, sustain: 0 };
        filtered.forEach(loc => counts[loc.type]++);
        const analyticsText = document.getElementById('analytics-text');
        analyticsText.innerHTML = `<p>Total Reports: ${filtered.length}</p>`;

        if (typeof Chart === 'undefined') {
            analyticsText.innerHTML += '<p>Graph not loaded - check internet</p>';
            console.error('Chart.js not loaded');
            return;
        }

        const ctx = document.getElementById('analytics-chart').getContext('2d');
        if (chart) chart.destroy();
        chart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Wi-Fi', 'Bike', 'EV', 'Sustain'],
                datasets: [{ label: 'Counts', data: [counts.wifi, counts.bike, counts.ev, counts.sustain], backgroundColor: ['#007bff', '#28a745', '#ffc107', '#dc3545'] }]
            },
            options: { scales: { y: { beginAtZero: true } } }
        });
        console.log('Graph rendered');
    }

    // Update UI (robust, with filters)
    function updateUI() {
        const searchTerm = document.getElementById('search-input').value.toLowerCase();
        const filterType = document.getElementById('type-filter').value;
        let filtered = locations.filter(loc => 
            (loc.title.toLowerCase().includes(searchTerm) ||
             loc.description.toLowerCase().includes(searchTerm) ||
             (loc.user && loc.user.toLowerCase().includes(searchTerm))) &&
            (filterType === 'all' || loc.type === filterType)
        );
        if (showMyReportsOnly) {
            filtered = filtered.filter(loc => loc.user === currentUser);
        }
        renderLocationsList(filtered);
        renderAnalytics(filtered);
        console.log('UI updated');
    }

    // Debounce function for input events
    function debounce(func, delay) {
        let timeout;
        return function(...args) {
            const context = this;
            clearTimeout(timeout);
            timeout = setTimeout(() => func.apply(context, args), delay);
        };
    }

    // Init Map (robust)
    function initMap() {
        console.log('Initializing map...');
        loadingEl.style.display = 'block'; // Ensure loading is visible
        loadingEl.querySelector('.progress-bar').style.animationPlayState = 'running'; // Start progress bar animation

        try {
            map = L.map('map').setView(currentCityCoords, defaultZoom);
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '&copy; OpenStreetMap contributors'
            }).addTo(map);
            console.log('Map initialized');

            map.on('click', (e) => {
                if (tempMarker) map.removeLayer(tempMarker);
                tempMarker = addMarker({ lat: e.latlng.lat, lng: e.latlng.lng, type: 'wifi', title: 'Preview' }, true);
                document.getElementById('lat').value = e.latlng.lat;
                document.getElementById('lng').value = e.latlng.lng;
            });

            locations = loadLocations(currentCity);
            locations.forEach(addMarker);
            updateUI();
            
            loadingEl.style.display = 'none'; // HIDE the loading spinner after map init and data load
            loadingEl.querySelector('.progress-bar').style.animationPlayState = 'paused'; // Pause progress bar
            console.log('Init complete');
        } catch (error) {
            console.error('Map init error:', error);
            loadingEl.textContent = translations[currentLanguage].mapFailed; // Use translation for error message
            loadingEl.querySelector('.progress-bar').style.animationPlayState = 'paused'; // Ensure animation stops
            // Keep the error text visible for a few seconds, then hide the entire loading overlay
            setTimeout(() => {
                loadingEl.style.display = 'none';
                showToast('mapFailed', 'error'); // Also notify with a toast
            }, 3000); // Hide after a delay
        }
    }

    // Toggle Dark Mode
    document.getElementById('dark-mode-toggle').addEventListener('click', () => {
        isDarkMode = !isDarkMode;
        document.body.classList.toggle('dark-mode', isDarkMode);
        localStorage.setItem(THEME_KEY, isDarkMode ? 'dark' : 'light');
        showToast(isDarkMode ? 'darkModeEnabled' : 'darkModeDisabled');
    });
    // Apply initial theme
    document.body.classList.toggle('dark-mode', isDarkMode);

    // Center on My Location
    document.getElementById('geolocate').addEventListener('click', () => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const { latitude, longitude } = position.coords;
                    map.setView([latitude, longitude], defaultZoom);
                    showToast('centeredOnLocation');
                },
                (error) => {
                    console.error('Geolocation error:', error);
                    showToast('geolocationFailed', 'error');
                }
            );
        } else {
            showToast('geolocationNotSupported', 'error');
        }
    });

    // Toggle Heatmap (FIX: Adjusted minOpacity for better visibility, more sample data also helps)
    document.getElementById('heatmap-toggle').addEventListener('click', () => {
        isHeatmapActive = !isHeatmapActive;
        if (isHeatmapActive) {
            // leaflet.heat expects [lat, lng, intensity]. Intensity can be 1 for all points.
            const heatPoints = locations.map(loc => [loc.lat, loc.lng, 1]);
            
            heatLayer = L.heatLayer(heatPoints, {
                minOpacity: 0.2, // FIX: Increased minOpacity for better visibility
                radius: 25,
                blur: 15,
                maxZoom: 17,
                gradient: {0.0: 'blue', 0.5: 'lime', 1.0: 'red'}
            }).addTo(map);
            showToast('heatmapEnabled');
        } else if (heatLayer) {
            map.removeLayer(heatLayer);
            heatLayer = null;
            showToast('heatmapDisabled');
        }
    });

    // AI Suggestion (Gemini) - with UI feedback (FIXES: API Key check, refined prompt, client-side sanity check)
    document.getElementById('ai-suggest').addEventListener('click', async () => {
        const aiButton = document.getElementById('ai-suggest');
        // FIX: Check against the specific placeholder string to ensure user has replaced it.
        if (!GEMINI_API_KEY || GEMINI_API_KEY === 'YOUR_GEMINI_API_KEY_HERE') { 
            showToast('aiKeyMissing', 'error');
            return;
        }
        if (locations.length < 2) {
            showToast('aiAddMoreReports', 'error');
            return;
        }

        aiButton.disabled = true;
        aiButton.textContent = translations[currentLanguage].thinkingText;

        try {
            // FIX: Refined prompt to encourage staying within city limits/vicinity
            const prompt = `Given the current city is ${currentCity}, and a list of existing reports (JSON): ${JSON.stringify(locations.slice(0, 10))}. Suggest an optimal new location for a new smart city resource. The location should be *within the general vicinity* of these existing reports or within the city limits of ${currentCity} if no specific area is indicated by reports. Provide the suggestion in the format "Suggested lat: NUMBER, lng: NUMBER". Explain the optimal choice in 2 sentences, including predicted impact and how it relates to ${currentCity}'s specific needs.`;
            
            const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${GEMINI_API_KEY}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
            });
            if (!response.ok) throw new Error('API response not OK');
            const data = await response.json();
            const suggestion = data.candidates[0].content.parts[0].text;
            
            const latMatch = suggestion.match(/lat:\s*([\d.-]+)/i);
            const lngMatch = suggestion.match(/lng:\s*([\d.-]+)/i);
            if (latMatch && lngMatch) {
                const lat = parseFloat(latMatch[1]);
                const lng = parseFloat(lngMatch[1]); // FIX: Ensure correct capture group for longitude
                if (!isNaN(lat) && !isNaN(lng)) {
                    // FIX: Client-side check for geographical sanity
                    const suggestedLatLng = L.latLng(lat, lng);
                    const currentCityCenterLatLng = L.latLng(currentCityCoords[0], currentCityCoords[1]);
                    const distance = suggestedLatLng.distanceTo(currentCityCenterLatLng); // Distance in meters

                    const MAX_DISTANCE_KM = 100; // Define a reasonable max distance from city center (adjust as needed)

                    if (distance / 1000 > MAX_DISTANCE_KM) {
                        showToast('aiSuggestionTooFar', 'error', currentCity); // Use new translation key
                        console.warn(`AI suggested location (${lat}, ${lng}) is too far (${(distance/1000).toFixed(2)} km) from ${currentCity} center.`);
                        // Still add the marker but maybe zoom out to show context
                        L.marker([lat, lng]).addTo(map).bindPopup('AI Suggested (Likely too far): ' + suggestion.split('.')[0]).openPopup();
                        map.setView([lat, lng], 10); // Zoom out to show the distant suggestion
                    } else {
                        L.marker([lat, lng]).addTo(map).bindPopup('AI Suggested Location: ' + suggestion.split('.')[0]).openPopup();
                        map.setView([lat, lng], 15);
                        showToast(`AI Suggestion: ${suggestion}`); // Direct string here is okay for AI output
                    }
                } else {
                    showToast('aiInvalidCoords', 'error', suggestion);
                }
            } else {
                showToast('aiNoCoordsFound', 'error', suggestion);
            }
        } catch (error) {
            console.error('AI error:', error);
            showToast('aiFailed', 'error');
        } finally {
            aiButton.disabled = false;
            aiButton.textContent = translations[currentLanguage].aiSuggest;
        }
    });

    // Login (Demo) - Improved with status and persistence, and pre-fill user input
    document.getElementById('user-login').addEventListener('click', () => {
        const userName = prompt('Enter your name for demo login (or cancel for Anonymous):');
        currentUser = userName || 'Anonymous';
        localStorage.setItem(USER_KEY, currentUser);
        document.getElementById('user-status').textContent = `${translations[currentLanguage].loggedInAs}${currentUser}`;
        document.getElementById('user').value = currentUser === 'Anonymous' ? '' : currentUser; // Pre-fill form field
        showToast('loggedInAsUser', 'success', currentUser);
        updateUI(); // Refresh to show user-specific reports
    });
    // Load initial status and pre-fill user input
    document.getElementById('user-status').textContent = `${translations[currentLanguage].loggedInAs}${currentUser}`;
    document.getElementById('user').value = currentUser === 'Anonymous' ? '' : currentUser;


    // My Reports Toggle (new)
    document.getElementById('my-reports-toggle').addEventListener('click', () => {
        showMyReportsOnly = !showMyReportsOnly;
        document.getElementById('my-reports-toggle').textContent = showMyReportsOnly ? translations[currentLanguage].showAllReports : translations[currentLanguage].showMyReportsOnly;
        updateUI();
    });

    // --- NEW: City Search Functionality ---
    async function searchAndSetCity(cityName) {
        if (!cityName) {
            showToast('Please enter a city name.', 'error'); // Direct string here is okay
            return;
        }

        searchCityBtn.disabled = true;
        searchCityBtn.textContent = translations[currentLanguage].searchingCity;
        citySearchInput.disabled = true;

        try {
            // Using Nominatim (OpenStreetMap) for geocoding
            const response = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(cityName)}&format=json&limit=1`, {
                headers: { 'User-Agent': 'CityLink305/1.0' } // Be a good citizen, provide a User-Agent
            });
            if (!response.ok) throw new Error('Geocoding API response not OK');
            const data = await response.json();

            if (data && data.length > 0) {
                const result = data[0];
                const lat = parseFloat(result.lat);
                const lng = parseFloat(result.lon);
                const displayName = result.display_name.split(',')[0].trim(); // Get a simpler name

                currentCity = displayName;
                currentCityCoords = [lat, lng];
                localStorage.setItem('citylink_current_city', currentCity); // Persist
                localStorage.setItem('citylink_current_city_coords', JSON.stringify(currentCityCoords)); // Persist

                clearMarkers();
                if (heatLayer) map.removeLayer(heatLayer);
                map.setView(currentCityCoords, defaultZoom);
                locations = loadLocations(currentCity); // Load data for the new city
                locations.forEach(addMarker);
                updateUI();
                showToast('switchedToCity', 'success', currentCity);
            } else {
                showToast('cityNotFound', 'error', cityName);
            }
        } catch (error) {
            console.error('Geocoding error:', error);
            showToast('failedToGeocode', 'error');
        } finally {
            searchCityBtn.disabled = false;
            searchCityBtn.textContent = translations[currentLanguage].citySearchGo;
            citySearchInput.disabled = false;
            // citySearchInput.value = ''; // Optionally clear input after successful search
        }
    }

    // Event listener for City Search button
    searchCityBtn.addEventListener('click', () => {
        searchAndSetCity(citySearchInput.value);
    });

    // Event listener for Enter key in City Search input
    citySearchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault(); // Prevent form submission if input is inside a form
            searchAndSetCity(citySearchInput.value);
        }
    });
    // --- END NEW: City Search Functionality ---


    // Language Toggle (new)
    document.getElementById('language-toggle').addEventListener('click', () => {
        const newLang = currentLanguage === 'en' ? 'es' : 'en';
        updateLanguage(newLang);
    });
    updateLanguage(currentLanguage); // Initial language update

    // Global Data Load (new - open data integration, with UI feedback)
    document.getElementById('global-data').addEventListener('click', async () => {
        const globalDataButton = document.getElementById('global-data');
        globalDataButton.disabled = true;
        globalDataButton.textContent = translations[currentLanguage].loadingText;
        try {
            const center = map.getCenter();
            // Using more specific query to avoid too many results far away
            const res = await fetch(`https://api.openchargemap.io/v3/poi/?output=json&maxresults=20&latitude=${center.lat}&longitude=${center.lng}&distance=5&distanceunit=mi`);
            if (!res.ok) throw new Error('OpenChargeMap API response not OK');
            const data = await res.json();
            data.forEach(poi => {
                if (poi.AddressInfo) {
                    L.marker([poi.AddressInfo.Latitude, poi.AddressInfo.Longitude]).addTo(map)
                        .bindPopup(`<b>${poi.AddressInfo.Title}</b><br>Global EV Charger`);
                }
            });
            showToast('globalEVLoaded');
        } catch (error) {
            console.error('Global data error:', error);
            showToast('globalEVFailed', 'error');
        } finally {
            globalDataButton.disabled = false;
            globalDataButton.textContent = translations[currentLanguage].loadGlobalData;
        }
    });

    // Form Submit (robust with feedback and user)
    document.getElementById('report-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const button = document.getElementById('submit-button');
        button.disabled = true;
        button.textContent = translations[currentLanguage].addingText;
        const title = document.getElementById('title').value;
        const description = document.getElementById('description').value;
        const type = document.getElementById('type').value;
        const user = document.getElementById('user').value || currentUser;
        const lat = parseFloat(document.getElementById('lat').value);
        const lng = parseFloat(document.getElementById('lng').value);

        if (!title || isNaN(lat) || isNaN(lng)) {
            showToast('fillAllFields', 'error');
            button.disabled = false;
            button.textContent = translations[currentLanguage].addReportButton;
            return;
        }
        if (locations.length >= MAX_MARKERS) {
            showToast('maxMarkersReached', 'error');
            button.disabled = false;
            button.textContent = translations[currentLanguage].addReportButton;
            return;
        }

        locations.push({ title, description, type, lat, lng, user });
        saveLocations(locations, currentCity);
        addMarker(locations[locations.length - 1]);
        updateUI();
        e.target.reset();
        document.getElementById('user').value = currentUser === 'Anonymous' ? '' : currentUser; // Keep user field if logged in
        if (tempMarker) map.removeLayer(tempMarker);
        tempMarker = null;
        showToast('reportAdded');
        button.disabled = false;
        button.textContent = translations[currentLanguage].addReportButton;
    });

    // Clear Data
    document.getElementById('clear-data').addEventListener('click', () => {
        if (confirm(translations[currentLanguage].clearDataConfirm)) {
            localStorage.removeItem(`${STORAGE_KEY}_${currentCity.replace(/\s/g, '_')}`); // Use sanitized city name
            locations = [];
            clearMarkers();
            updateUI();
            showToast('dataCleared');
        }
    });

    // Export Data (with freemium limit and UI feedback)
    document.getElementById('export-data').addEventListener('click', () => {
        const exportButton = document.getElementById('export-data');
        if (exportCount >= 3) { // Simulate premium limit
            showToast('exportLimitReached', 'error');
            return;
        }
        exportCount++;
        localStorage.setItem(EXPORT_COUNT_KEY, exportCount.toString()); // Persist export count

        exportButton.disabled = true;
        exportButton.textContent = translations[currentLanguage].exportingText;

        try {
            const dataStr = JSON.stringify(locations);
            const blob = new Blob([dataStr], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `citylink_reports_${currentCity.replace(/\s/g, '_')}.json`; // Use sanitized city name
            a.click();
            URL.revokeObjectURL(url);
            showToast('reportsExported');
        } catch (error) {
            console.error('Export error:', error);
            showToast('Failed to export reports', 'error');
        } finally {
            exportButton.disabled = false;
            exportButton.textContent = translations[currentLanguage].exportData;
        }
    });

    // Import Data (with UI feedback and validation)
    document.getElementById('import-data').addEventListener('click', () => {
        document.getElementById('import-file').click();
    });
    document.getElementById('import-file').addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const importButton = document.getElementById('import-data');
        importButton.disabled = true;
        importButton.textContent = translations[currentLanguage].importingText;

        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const imported = JSON.parse(event.target.result);
                // Basic validation for imported data structure
                if (!Array.isArray(imported) || !imported.every(item => item.title && typeof item.lat === 'number' && typeof item.lng === 'number')) {
                    throw new Error(translations[currentLanguage].invalidFile);
                }
                locations = [...locations, ...imported]; // Merge
                saveLocations(locations, currentCity);
                clearMarkers();
                locations.forEach(addMarker);
                updateUI();
                showToast('reportsImported');
            } catch (error) {
                console.error('Import error:', error);
                showToast('invalidFile', 'error');
            } finally {
                importButton.disabled = false;
                importButton.textContent = translations[currentLanguage].importData;
                e.target.value = ''; // Clear file input
            }
        };
        reader.onerror = () => {
            showToast('invalidFile', 'error');
            importButton.disabled = false;
            importButton.textContent = translations[currentLanguage].importData;
            e.target.value = ''; // Clear file input
        };
        reader.readAsText(file);
    });

    // Report Modal
    const modalClose = document.getElementById('modal-close');
    modalClose.addEventListener('click', () => reportModal.style.display = 'none');

    function showReportModal(loc, index) {
        currentEditIndex = index;
        document.getElementById('edit-title').value = loc.title;
        document.getElementById('edit-description').value = loc.description;
        document.getElementById('edit-type').value = loc.type;
        document.getElementById('edit-user').value = loc.user || 'Anonymous';
        document.getElementById('edit-coords').textContent = `Coords: (${loc.lat.toFixed(4)}, ${loc.lng.toFixed(4)})`; // Display with fixed precision
        reportModal.style.display = 'block';
    }

    document.getElementById('modal-save').addEventListener('click', () => {
        if (currentEditIndex === -1) return;
        const saveButton = document.getElementById('modal-save');
        saveButton.disabled = true;
        saveButton.textContent = translations[currentLanguage].savingText;

        const loc = locations[currentEditIndex];
        loc.title = document.getElementById('edit-title').value;
        loc.description = document.getElementById('edit-description').value;
        loc.type = document.getElementById('edit-type').value;
        loc.user = document.getElementById('edit-user').value;
        saveLocations(locations, currentCity);
        clearMarkers();
        locations.forEach(addMarker);
        updateUI();
        reportModal.style.display = 'none';
        showToast('changesSaved');

        saveButton.disabled = false;
        saveButton.textContent = translations[currentLanguage].saveChanges;
    });

    // Zoom to Location (improved with precision and marker popup)
    document.getElementById('modal-zoom').addEventListener('click', () => {
        if (currentEditIndex === -1) return;
        const loc = locations[currentEditIndex];
        const zoomLat = parseFloat(loc.lat);
        const zoomLng = parseFloat(loc.lng);
        map.setView([zoomLat, zoomLng], 16); // Higher zoom for precision
        
        const tempZoomMarker = L.marker([zoomLat, zoomLng]).addTo(map)
            .bindPopup(`<b>${loc.title}</b><br>${loc.description || ''}<br>Type: ${loc.type}<br>User: ${loc.user || 'Anonymous'}`)
            .openPopup();
        setTimeout(() => map.removeLayer(tempZoomMarker), 3000);
        
        reportModal.style.display = 'none';
        showToast('zoomedToLocation', 'success', zoomLat.toFixed(4), zoomLng.toFixed(4));
    });

    // Social Sharing (improved with Web Share API)
    document.getElementById('modal-share').addEventListener('click', () => {
        if (currentEditIndex === -1) return;
        const loc = locations[currentEditIndex];
        const shareText = `${loc.title} (${loc.type}) by ${loc.user || 'Anonymous'} at (${loc.lat.toFixed(4)}, ${loc.lng.toFixed(4)}) in ${currentCity}. Description: ${loc.description}. Check it out on CityLink 305!`;
        const shareData = {
            title: loc.title,
            text: shareText,
            url: window.location.href
        };
        if (navigator.share) {
            navigator.share(shareData)
                .then(() => showToast('shared'))
                .catch((error) => {
                    console.error('Sharing failed:', error);
                    showToast('sharingFailed', 'error');
                });
        } else {
            navigator.clipboard.writeText(shareData.text)
                .then(() => showToast('copiedToClipboard'))
                .catch((error) => {
                    console.error('Failed to copy:', error);
                    showToast('sharingFailed', 'error');
                });
        }
    });

    document.getElementById('modal-delete').addEventListener('click', () => {
        if (currentEditIndex === -1 || !confirm(translations[currentLanguage].deleteReportConfirm)) return;
        locations.splice(currentEditIndex, 1);
        saveLocations(locations, currentCity);
        clearMarkers();
        locations.forEach(addMarker);
        updateUI();
        reportModal.style.display = 'none';
        showToast('reportDeleted');
    });

    // Onboarding Modal
    const onboardingClose = document.getElementById('onboarding-close');
    const onboardingOk = document.getElementById('onboarding-ok');
    onboardingClose.addEventListener('click', () => onboardingModal.style.display = 'none');
    onboardingOk.addEventListener('click', () => {
        onboardingModal.style.display = 'none';
        localStorage.setItem(ONBOARDING_KEY, 'true');
    });
    if (!localStorage.getItem(ONBOARDING_KEY)) {
        onboardingModal.style.display = 'block';
    }

    // Close modals when clicking outside their content (on the backdrop)
    window.addEventListener('click', (event) => {
        if (event.target == reportModal) {
            reportModal.style.display = 'none';
        }
        if (event.target == onboardingModal) {
            onboardingModal.style.display = 'none';
            localStorage.setItem(ONBOARDING_KEY, 'true');
        }
    });

    // Search and Filter Listeners (search input is debounced)
    document.getElementById('search-input').addEventListener('input', debounce(updateUI, 300));
    document.getElementById('type-filter').addEventListener('change', updateUI);

    // Initialize
    initMap();
});