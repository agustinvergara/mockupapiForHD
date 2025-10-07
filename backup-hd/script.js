// SPA Router and State Management
class SPARouter {
    constructor() {
        this.routes = {
            'login': { title: 'Iniciar Sesión', subtitle: 'Acceso al Sistema de Gestión Financiera' },
            'index': { title: 'Sistema de Gestión Financiera', subtitle: 'Gestión integral de préstamos y desembolsos', bgImage: 'combImg.png' },
            'ingresar': { title: 'Ingresar HD_CORTA', subtitle: 'Crear nuevo registro en HD_CORTA', bgImage: 'cortaImg.png' },
            'modificar': { title: 'Modificar HD_CORTA', subtitle: 'Editar registro existente en HD_CORTA', bgImage: 'cortaImg.png' },
            'aperturar': { title: 'Aperturar HD_MASTER', subtitle: 'Crear nuevo registro en HD_MASTER', bgImage: 'masterImg.png' },
            'renovacion': { title: 'Renovación HD_MASTER', subtitle: 'Renovar registro existente en HD_MASTER', bgImage: 'masterImg.png' },
            'hoja-desembolso': { title: 'Hoja de Desembolso', subtitle: 'Vista combinada de HD_CORTA y HD_MASTER', bgImage: 'combImg.png' }
        };
        
        this.loginView = document.getElementById('login-view');
        this.mainApp = document.getElementById('main-app');
        this.logoutBtn = document.getElementById('logoutBtn');

        this.isAuthenticated = this.checkAuth();
        this.currentRoute = null;
        this.init();
    }

    init() {
        this.logoutBtn.addEventListener('click', () => this.logout());

        // Handle hash changes
        window.addEventListener('hashchange', () => {
            const routeFromHash = this.getRouteFromHash();
            this.navigateTo(routeFromHash, false);
        });

        // Initial navigation
        const initialRoute = this.getRouteFromHash();
        this.navigateTo(initialRoute, true);
    }

    getRouteFromHash() {
        const hash = window.location.hash || '';
        const route = hash.startsWith('#') ? hash.substring(1) : hash;
        const defaultRoute = this.checkAuth() ? 'index' : 'login';
        return route && this.routes[route] ? route : defaultRoute;
    }

    async navigateTo(route, updateHash = true) {
        this.isAuthenticated = this.checkAuth();

        if (!this.isAuthenticated && route !== 'login') {
            route = 'login';
            updateHash = true; 
        } else if (this.isAuthenticated && route === 'login') {
            route = 'index';
            updateHash = true;
        }

        if (this.currentRoute === route) return;
        
        this.currentRoute = route;
        
        if (updateHash) {
            if (route === 'index' || route === 'login') {
                // Clean the URL for root pages
                history.pushState("", document.title, window.location.pathname + window.location.search);
            } else {
                window.location.hash = `#${route}`;
            }
        }

        await this.updatePageContent();
    }

    async updatePageContent() {
        const routeInfo = this.routes[this.currentRoute];
        
        if (!routeInfo) {
            console.error('Route not found:', this.currentRoute);
            return;
        }

        // Set the background for the main app container.
        // The login view has its own static background set in CSS, so we only handle other views here.
        if (this.currentRoute !== 'login' && routeInfo.bgImage) {
            document.documentElement.style.setProperty('--app-background-image', `url('${routeInfo.bgImage}')`);
        } else if (this.currentRoute !== 'login') {
            // Clear the background for views that don't have one specified
            document.documentElement.style.setProperty('--app-background-image', 'none');
        }

        if (this.currentRoute === 'login') {
            this.mainApp.style.display = 'none';
            this.logoutBtn.style.display = 'none';
            this.loginView.style.display = 'flex';
            await this.loadRouteContent('login', this.loginView);
        } else {
            this.loginView.style.display = 'none';
            this.mainApp.style.display = 'flex';
            this.logoutBtn.style.display = 'inline-flex';

            const header = this.mainApp.querySelector('.header');
            header.innerHTML = `<h1>${routeInfo.title}</h1><p>${routeInfo.subtitle}</p>`;
            
            const mainContent = this.mainApp.querySelector('.main-content');
            await this.loadRouteContent(this.currentRoute, mainContent);
        }

        // Update page title and header
        document.title = routeInfo.title + ' - Sistema de Gestión Financiera';
        
        // Update navigation state
        this.updateNavigationState();
    }

    async loadRouteContent(route, container) {
        try {
            let content = '';
            
            switch (route) {
                case 'login':
                    content = this.getLoginContent();
                    break;
                case 'index':
                    content = this.getIndexContent();
                    break;
                case 'ingresar':
                    content = this.getIngresarContent();
                    break;
                case 'modificar':
                    content = this.getModificarContent();
                    break;
                case 'aperturar':
                    content = this.getAperturarContent();
                    break;
                case 'renovacion':
                    content = this.getRenovacionContent();
                    break;
                case 'hoja-desembolso':
                    content = this.getHojaDesembolsoContent();
                    break;
                default:
                    content = '<p>Página no encontrada</p>';
            }
            
            container.innerHTML = content;
            
            // Re-initialize any necessary event listeners
            this.initializeRouteEventListeners(route);
            
        } catch (error) {
            console.error('Error loading route content:', error);
            container.innerHTML = '<p>Error al cargar el contenido</p>';
        }
    }

    getLoginContent() {
        return `
            <div class="login-container">
                <img src="leon.png" alt="logo-bac" width="60" height="60" >
                <h1>Bienvenido</h1>
                <p>Ingrese sus credenciales para acceder al sistema.</p>
                <form id="loginForm" class="login-form">
                    <div class="form-group">
                        <label for="username">Usuario</label>
                        <input type="text" id="username" name="username" required value="admin">
                    </div>
                    <div class="form-group">
                        <label for="password">Contraseña</label>
                        <input type="password" id="password" name="password" required value="password">
                    </div>
                    <button type="submit" class="btn btn-primary">
                        Ingresar
                    </button>
                </form>
            </div>
        `;
    }

    getIndexContent() {
        return `
            <!-- HD_CORTA y HD_MASTER Operations -->
            <div class="operations-grid">
                <!-- HD_CORTA Section -->
                <div class="operations-section">
                    <h2 class="section-title">Operaciones HD_CORTA</h2>
                    <div class="cards-grid">
                        <div class="card" onclick="router.navigateTo('ingresar')">
                            <div class="card-header">
                                <div class="icon-container">
                                    <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                        <path d="M12 5v14m7-7H5"/>
                                    </svg>
                                </div>
                                <h3>Ingresar</h3>
                                <p>Crear nuevo registro en HD_CORTA</p>
                            </div>
                            <div class="card-content">
                                <button class="btn btn-primary">Acceder</button>
                            </div>
                        </div>

                        <div class="card" onclick="router.navigateTo('modificar')">
                            <div class="card-header">
                                <div class="icon-container">
                                    <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                                        <path d="m18.5 2.5 1 1L13 10l-4 1 1-4z"/>
                                    </svg>
                                </div>
                                <h3>Modificar</h3>
                                <p>Editar registro existente en HD_CORTA</p>
                            </div>
                            <div class="card-content">
                                <button class="btn btn-secondary">Acceder</button>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- HD_MASTER Section -->
                <div class="operations-section">
                    <h2 class="section-title">Operaciones HD_MASTER</h2>
                    <div class="cards-grid">
                        <div class="card" onclick="router.navigateTo('aperturar')">
                            <div class="card-header">
                                <div class="icon-container">
                                    <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                        <rect width="18" height="11" x="3" y="11" rx="2" ry="2"/>
                                        <path d="m7 11V7a5 5 0 0 1 10 0v4"/>
                                    </svg>
                                </div>
                                <h3>Aperturar</h3>
                                <p>Crear nuevo registro en HD_MASTER</p>
                            </div>
                            <div class="card-content">
                                <button class="btn btn-primary">Acceder</button>
                            </div>
                        </div>

                        <div class="card" onclick="router.navigateTo('renovacion')">
                            <div class="card-header">
                                <div class="icon-container">
                                    <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                        <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/>
                                        <path d="M21 3v5h-5"/>
                                    </svg>
                                </div>
                                <h3>Renovación</h3>
                                <p>Renovar registro existente en HD_MASTER</p>
                            </div>
                            <div class="card-content">
                                <button class="btn btn-secondary">Acceder</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Hoja de Desembolso Section -->
            <div class="reports-section">
                <h2 class="section-title">Reportes Combinados</h2>
                <div class="card single-card" onclick="router.navigateTo('hoja-desembolso')">
                    <div class="card-header">
                        <div class="icon-container">
                            <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                                <polyline points="14,2 14,8 20,8"/>
                                <line x1="16" y1="13" x2="8" y2="13"/>
                                <line x1="16" y1="17" x2="8" y2="17"/>
                                <polyline points="10,9 9,9 8,9"/>
                            </svg>
                        </div>
                        <h3>Hoja de Desembolso</h3>
                        <p>Vista combinada de HD_CORTA y HD_MASTER</p>
                    </div>
                    <div class="card-content">
                        <button class="btn btn-accent">Acceder</button>
                    </div>
                </div>
            </div>
        `;
    }

    getIngresarContent() {
        return `
            <nav class="back-nav">
                <a href="#" class="back-link" onclick="router.navigateTo('index')">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="m15 18-6-6 6-6"/>
                    </svg>
                    Volver al inicio
                </a>
            </nav>

            <div class="form-container">
                <form id="ingresarForm" class="form-grid">
                    <!-- Basic Information -->
                    <div class="form-section">
                        <h3>Información Básica</h3>
                        <div class="form-group">
                            <label for="cif">CIF *</label>
                            <input type="text" id="cif" name="CIF" required>
                        </div>
                        <div class="form-group">
                            <label for="secuencia">Secuencia *</label>
                            <input type="number" id="secuencia" name="Secuencia" required>
                        </div>
                        <div class="form-group">
                            <label for="codProducto">Código de Producto *</label>
                            <input type="text" id="codProducto" name="Cod_Producto" required>
                        </div>
                        <div class="form-group">
                            <label for="montoPrestamo">Monto Préstamo *</label>
                            <input type="number" id="montoPrestamo" name="Monto_préstamo" step="0.01" required>
                        </div>
                        <div class="form-group">
                            <label for="montoAcreditar">Monto a Acreditar</label>
                            <input type="number" id="montoAcreditar" name="Monto_Acreditar" step="0.01" value="0">
                        </div>
                    </div>

                    <!-- Interest Rate Information -->
                    <div class="form-section">
                        <h3>Información de Tasa de Interés</h3>
                        <div class="form-group">
                            <label for="tipoTasa">Tipo de Tasa *</label>
                            <select id="tipoTasa" name="Tipo_Tasa" required>
                                <option value="">Seleccionar...</option>
                                <option value="Fija">Fija</option>
                                <option value="Indexada">Indexada</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label for="tasaInteresFija">Tasa de Interés Fija (%)</label>
                            <input type="number" id="tasaInteresFija" name="Tasa_Interes_Fija" step="0.01" min="0" max="100">
                        </div>
                        <div class="form-group">
                            <label for="tasaInteresIndexada">Tasa de Interés Indexada</label>
                            <input type="text" id="tasaInteresIndexada" name="Tasa_Interes_Indexada" placeholder="LIBOR, etc.">
                        </div>
                        <div class="form-group">
                            <label for="spread">Spread (%)</label>
                            <input type="number" id="spread" name="Spread" step="0.01" min="0">
                        </div>
                        <div class="form-group">
                            <label for="tasaMinima">Tasa Mínima (%)</label>
                            <input type="number" id="tasaMinima" name="Tasa_Mínima" step="0.01" min="0">
                        </div>
                    </div>

                    <!-- FECI Information -->
                    <div class="form-section">
                        <h3>Información FECI</h3>
                        <div class="form-group">
                            <label for="feci">FECI *</label>
                            <select id="feci" name="FECI" required>
                                <option value="">Seleccionar...</option>
                                <option value="Aplica">Aplica</option>
                                <option value="No Aplica">No Aplica</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label for="noCobroFeci">No Cobro de FECI</label>
                            <select id="noCobroFeci" name="No_cobro_de_Feci">
                                <option value="">Seleccionar...</option>
                                <option value="Sí">Sí</option>
                                <option value="No">No</option>
                            </select>
                        </div>
                    </div>

                    <!-- Commission Information -->
                    <div class="form-section">
                        <h3>Información de Comisiones</h3>
                        <div class="form-group">
                            <label for="tipoComision">Tipo de Comisión *</label>
                            <select id="tipoComision" name="Tipo_Comisión" required>
                                <option value="">Seleccionar...</option>
                                <option value="Porcentaje">Porcentaje</option>
                                <option value="Fija">Fija</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label for="comisionFija">Comisión Fija</label>
                            <input type="number" id="comisionFija" name="Comision_Fija" step="0.01" min="0" value="0">
                        </div>
                        <div class="form-group">
                            <label for="comisionPorcentaje">Comisión Porcentaje (%)</label>
                            <input type="number" id="comisionPorcentaje" name="Comisión__P" step="0.01" min="0" value="0">
                        </div>
                    </div>

                    <!-- Legal Documentation -->
                    <div class="form-section">
                        <h3>Documentación Legal</h3>
                        <div class="form-group">
                            <label for="docsNotaria">Documentos Notaría</label>
                            <input type="number" id="docsNotaria" name="Docs_Notaria" step="0.01" min="0" value="0">
                        </div>
                        <div class="form-group">
                            <label for="confDocLegal">Conf. Doc. Legal</label>
                            <input type="number" id="confDocLegal" name="Conf_Doc_Legal" step="0.01" min="0" value="0">
                        </div>
                        <div class="form-group">
                            <label for="timbre">Timbre</label>
                            <input type="text" id="timbre" name="Timbre" placeholder="N/A">
                        </div>
                        <div class="form-group">
                            <label for="noCobroNotaria">No Cobro Notaría</label>
                            <select id="noCobroNotaria" name="No_Cobro_Notaria">
                                <option value="">Seleccionar...</option>
                                <option value="Sí">Sí</option>
                                <option value="No">No</option>
                            </select>
                        </div>
                    </div>

                    <!-- Payment Information -->
                    <div class="form-section">
                        <h3>Información de Pago</h3>
                        <div class="form-group">
                            <label for="formaPago">Forma de Pago *</label>
                            <select id="formaPago" name="Forma_Pago" required>
                                <option value="">Seleccionar...</option>
                                <option value="Transferencia">Transferencia</option>
                                <option value="Cheque">Cheque</option>
                                <option value="Efectivo">Efectivo</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label for="instrDes">Instr. Des.</label>
                            <input type="number" id="instrDes" name="Instr_des" step="0.01" min="0" value="0">
                        </div>
                        <div class="form-group">
                            <label for="numeroCuenta">Número de Cuenta</label>
                            <input type="number" id="numeroCuenta" name="Numero_cuenta">
                        </div>
                        <div class="form-group">
                            <label for="nombreBeneficiario">Nombre Beneficiario *</label>
                            <input type="text" id="nombreBeneficiario" name="Nombre_Beneficiario" required>
                        </div>
                    </div>

                    <!-- Terms and Conditions -->
                    <div class="form-section full-width">
                        <h3>Términos y Condiciones</h3>
                        <div class="form-group">
                            <label for="terminos">Términos</label>
                            <textarea id="terminos" name="Terminos" placeholder="Ingrese términos y condiciones..."></textarea>
                        </div>
                    </div>

                    <!-- Rate Revision Information -->
                    <div class="form-section">
                        <h3>Revisión de Tasa</h3>
                        <div class="form-group">
                            <label for="c1RevisionTasa">C1 F. Revisión Tasa</label>
                            <input type="text" id="c1RevisionTasa" name="C1_F_Revision__Tasa">
                        </div>
                        <div class="form-group">
                            <label for="c2RevisionTasa">C2 F. Revisión Tasa</label>
                            <input type="text" id="c2RevisionTasa" name="C2_F_Revision__Tasa">
                        </div>
                        <div class="form-group">
                            <label for="c3RevisionTasa">C3 F. Revisión Tasa</label>
                            <input type="text" id="c3RevisionTasa" name="C3_F_Revision__Tasa">
                        </div>
                    </div>

                    <!-- Date Information -->
                    <div class="form-section">
                        <h3>Fechas</h3>
                        <div class="form-group">
                            <label for="c1FechaValor">C1 Fecha Valor</label>
                            <input type="date" id="c1FechaValor" name="C1_Fecha_Valor">
                        </div>
                        <div class="form-group">
                            <label for="c2FechaValor">C2 Fecha Valor</label>
                            <input type="date" id="c2FechaValor" name="C2_Fecha_Valor">
                        </div>
                        <div class="form-group">
                            <label for="c3FechaValor">C3 Fecha Valor</label>
                            <input type="date" id="c3FechaValor" name="C3_Fecha_Valor">
                        </div>
                        <div class="form-group">
                            <label for="c1FechaPlanPago">C1 Fecha Plan de Pago</label>
                            <input type="date" id="c1FechaPlanPago" name="C1_Fech__plan_de_pago">
                        </div>
                        <div class="form-group">
                            <label for="c2FechaPlanPago">C2 Fecha Plan de Pago</label>
                            <input type="date" id="c2FechaPlanPago" name="C2_Fech__plan_de_pago">
                        </div>
                        <div class="form-group">
                            <label for="c3FechaPlanPago">C3 Fecha Plan de Pago</label>
                            <input type="date" id="c3FechaPlanPago" name="C3_Fech__plan_de_pago">
                        </div>
                    </div>

                    <!-- Additional Information -->
                    <div class="form-section">
                        <h3>Información Adicional</h3>
                        <div class="form-group">
                            <label for="elaboradorPor">Elaborador por</label>
                            <input type="text" id="elaboradorPor" name="Elaborador_pór">
                        </div>
                        <div class="form-group">
                            <label for="autorizadoPor">Autorizado por</label>
                            <input type="text" id="autorizadoPor" name="Aurotizado_por">
                        </div>
                        <div class="form-group">
                            <label for="paisRiesgo">País Riesgo</label>
                            <input type="text" id="paisRiesgo" name="Pais_Riesgo" placeholder="ALB">
                        </div>
                        <div class="form-group">
                            <label for="tipoDocumento">Tipo Documento</label>
                            <input type="text" id="tipoDocumento" name="Tipo_Documento">
                        </div>
                        <div class="form-group">
                            <label for="debitoGasto">Débito Gasto</label>
                            <input type="text" id="debitoGasto" name="Debito_Gasto" placeholder="Cuenta">
                        </div>
                    </div>

                    <!-- Maturity Dates -->
                    <div class="form-section">
                        <h3>Fechas de Vencimiento</h3>
                        <div class="form-group">
                            <label for="c1FVencimiento">C1 F. VEN</label>
                            <input type="text" id="c1FVencimiento" name="C1_F_VEN">
                        </div>
                        <div class="form-group">
                            <label for="c2FVencimiento">C2 F. VEN</label>
                            <input type="text" id="c2FVencimiento" name="C2_F_VEN">
                        </div>
                        <div class="form-group">
                            <label for="c3FVencimiento">C3 F. VEN</label>
                            <input type="text" id="c3FVencimiento" name="C3_F_VEN">
                        </div>
                    </div>

                    <!-- Comments -->
                    <div class="form-section full-width">
                        <h3>Comentarios</h3>
                        <div class="form-group">
                            <label for="comentarios">Comentarios</label>
                            <textarea id="comentarios" name="Comentarios" placeholder="Ingrese comentarios adicionales..."></textarea>
                        </div>
                    </div>

                    <div class="form-actions">
                        <button type="button" class="btn btn-secondary" onclick="clearForm(document.getElementById('ingresarForm'))">
                            Limpiar
                        </button>
                        <button type="submit" class="btn btn-primary">
                            Crear Registro
                        </button>
                    </div>
                </form>
            </div>
        `;
    }

    getModificarContent() {
        return `
            <nav class="back-nav">
                <a href="#" class="back-link" onclick="router.navigateTo('index')">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="m15 18-6-6 6-6"/>
                    </svg>
                    Volver al inicio
                </a>
            </nav>

            <div class="search-container">
                <div class="search-section">
                    <h3>Buscar Registro</h3>
                    <div class="search-form">
                        <div class="form-group">
                            <label for="cifInput">CIF</label>
                            <input type="text" id="cifInput" placeholder="Ingrese el CIF">
                        </div>
                        <div class="form-group">
                            <label for="secuenciaSelect">Secuencia</label>
                            <select id="secuenciaSelect" disabled>
                                <option value="">Seleccione secuencia…</option>
                            </select>
                        </div>
                        <button type="button" class="btn btn-primary" id="loadCortaBtn">
                            Cargar
                        </button>
                    </div>
                </div>

                <div id="searchResults" class="search-results" style="display: none;"></div>

                <div id="editFormContainer" class="edit-form-container" style="display: none;">
                    <h3>Editar Registro</h3>
                    <form id="modificarForm" class="form-grid">
                        <input type="hidden" id="cortaKey" name="Key" />
                        <!-- Basic Information -->
                        <div class="form-section">
                            <h3>Información Básica</h3>
                            <div class="form-group">
                                <label for="editCif">CIF *</label>
                                <input type="text" id="editCif" name="CIF" required readonly>
                            </div>
                            <div class="form-group">
                                <label for="editSecuencia">Secuencia *</label>
                                <input type="number" id="editSecuencia" name="Secuencia" required readonly>
                            </div>
                            <div class="form-group">
                                <label for="editCodProducto">Código de Producto *</label>
                                <input type="text" id="editCodProducto" name="Cod_Producto" required>
                            </div>
                            <div class="form-group">
                                <label for="editMontoPrestamo">Monto Préstamo *</label>
                                <input type="number" id="editMontoPrestamo" name="Monto_préstamo" step="0.01" required>
                            </div>
                            <div class="form-group">
                                <label for="editMontoAcreditar">Monto a Acreditar</label>
                                <input type="number" id="editMontoAcreditar" name="Monto_Acreditar" step="0.01" value="0">
                            </div>
                        </div>
                        <!-- ... existing sections remain ... -->
                        <div class="form-actions">
                            <button type="button" class="btn btn-secondary" onclick="cancelEdit()">Cancelar</button>
                            <button type="submit" class="btn btn-primary">Actualizar Registro</button>
                        </div>
                    </form>
                </div>
            </div>
        `;
    }

    getAperturarContent() {
        return `
            <nav class="back-nav">
                <a href="#" class="back-link" onclick="router.navigateTo('index')">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="m15 18-6-6 6-6"/>
                    </svg>
                    Volver al inicio
                </a>
            </nav>

            <div class="form-container">
                <form id="aperturarForm" class="form-grid">
                    <!-- Basic Information -->
                    <div class="form-section">
                        <h3>Información Básica</h3>
                        <div class="form-group">
                            <label for="cif">CIF *</label>
                            <input type="text" id="cif" name="CIF" required>
                        </div>
                        <div class="form-group">
                            <label for="mes">Mes *</label>
                            <input type="number" id="mes" name="Mes" min="1" max="12" required>
                        </div>
                        <div class="form-group">
                            <label for="nombreCliente">Nombre del Cliente *</label>
                            <input type="text" id="nombreCliente" name="Nombre_del_cliente" required>
                        </div>
                        <div class="form-group">
                            <label for="pais">País</label>
                            <input type="text" id="pais" name="Pais" placeholder="PA">
                        </div>
                        <div class="form-group">
                            <label for="clienteExistente">Cliente Existente</label>
                            <select id="clienteExistente" name="Cliente_Existente">
                                <option value="">Seleccionar...</option>
                                <option value="Sí">Sí</option>
                                <option value="No">No</option>
                            </select>
                        </div>
                    </div>

                    <!-- Branch and Officer Information -->
                    <div class="form-section">
                        <h3>Información de Sucursal y Oficial</h3>
                        <div class="form-group">
                            <label for="branch">Sucursal</label>
                            <input type="text" id="branch" name="Branch" placeholder="Sucursal X">
                        </div>
                        <div class="form-group">
                            <label for="codigoOficial">Código Oficial</label>
                            <input type="text" id="codigoOficial" name="Codigo_Oficial" placeholder="ABC">
                        </div>
                        <div class="form-group">
                            <label for="oficialSecundario">Oficial Secundario</label>
                            <input type="text" id="oficialSecundario" name="Oficial_Secundario" placeholder="DEF">
                        </div>
                    </div>

                    <!-- Financing Information -->
                    <div class="form-section">
                        <h3>Información de Financiamiento</h3>
                        <div class="form-group">
                            <label for="tipoFinanciamiento">Tipo de Financiamiento</label>
                            <input type="text" id="tipoFinanciamiento" name="Tipo_de_financiamiento" placeholder="Tipo">
                        </div>
                        <div class="form-group">
                            <label for="formaPago">Forma de Pago *</label>
                            <select id="formaPago" name="Forma_de_Pago" required>
                                <option value="">Seleccionar...</option>
                                <option value="Transferencia">Transferencia</option>
                                <option value="Cheque">Cheque</option>
                                <option value="Efectivo">Efectivo</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label for="fondeador">Fondeador</label>
                            <input type="text" id="fondeador" name="Fondeador" placeholder="Fondo X">
                        </div>
                    </div>

                    <!-- Client Type and Gender Component -->
                    <div class="form-section">
                        <h3>Tipo de Cliente y Componente de Género</h3>
                        <div class="form-group">
                            <label for="tipoCliente">Tipo de Cliente</label>
                            <select id="tipoCliente" name="Tipo_de_Cliente">
                                <option value="">Seleccionar...</option>
                                <option value="PYME">PYME</option>
                                <option value="Corporativo">Corporativo</option>
                                <option value="Individual">Individual</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label for="componenteGenero">Componente de Género</label>
                            <select id="componenteGenero" name="Componente_de_Género">
                                <option value="">Seleccionar...</option>
                                <option value="N/A">N/A</option>
                                <option value="Mujer">Mujer</option>
                                <option value="Hombre">Hombre</option>
                            </select>
                        </div>
                    </div>

                    <!-- Payment Plan 1 -->
                    <div class="form-section">
                        <h3>Plan de Pago 1</h3>
                        <div class="form-group">
                            <label for="tipoPlan1">Tipo de Plan 1</label>
                            <input type="text" id="tipoPlan1" name="Tipo_de_Plan_1" placeholder="Plan A">
                        </div>
                        <div class="form-group">
                            <label for="ciclo1">Ciclo 1</label>
                            <input type="text" id="ciclo1" name="Ciclo_1" placeholder="Mensual">
                        </div>
                        <div class="form-group">
                            <label for="mCuota1">Monto Cuota 1</label>
                            <input type="number" id="mCuota1" name="M_Cuota_1" step="0.01" min="0" value="0">
                        </div>
                    </div>

                    <!-- Payment Plan 2 -->
                    <div class="form-section">
                        <h3>Plan de Pago 2</h3>
                        <div class="form-group">
                            <label for="tipoPlan2">Tipo de Plan 2</label>
                            <input type="text" id="tipoPlan2" name="Tipo_de_Plan_2" placeholder="">
                        </div>
                        <div class="form-group">
                            <label for="ciclo2">Ciclo 2</label>
                            <input type="text" id="ciclo2" name="Ciclo_2" placeholder="">
                        </div>
                        <div class="form-group">
                            <label for="mCuota2">Monto Cuota 2</label>
                            <input type="number" id="mCuota2" name="M_Cuota_2" step="0.01" min="0" value="0">
                        </div>
                    </div>

                    <!-- Payment Plan 3 -->
                    <div class="form-section">
                        <h3>Plan de Pago 3</h3>
                        <div class="form-group">
                            <label for="tipoPlan3">Tipo de Plan 3</label>
                            <input type="text" id="tipoPlan3" name="Tipo_de_Plan_3" placeholder="">
                        </div>
                        <div class="form-group">
                            <label for="ciclo3">Ciclo 3</label>
                            <input type="text" id="ciclo3" name="Ciclo_3" placeholder="">
                        </div>
                        <div class="form-group">
                            <label for="mCuota3">Monto Cuota 3</label>
                            <input type="number" id="mCuota3" name="M_Cuota_3" step="0.01" min="0" value="0">
                        </div>
                    </div>

                    <!-- Development Component 1 -->
                    <div class="form-section">
                        <h3>Componente de Desarrollo 1</h3>
                        <div class="form-group">
                            <label for="d1Componente">D1 Componente</label>
                            <input type="text" id="d1Componente" name="D1_Componente" placeholder="Ambiental">
                        </div>
                        <div class="form-group">
                            <label for="d1Subcategoria">D1 Subcategoría</label>
                            <input type="text" id="d1Subcategoria" name="D1_Subcategoria" placeholder="X">
                        </div>
                        <div class="form-group">
                            <label for="d1Codigo">D1 Código</label>
                            <input type="text" id="d1Codigo" name="D1_Codigo" placeholder="AX1">
                        </div>
                        <div class="form-group">
                            <label for="d1Utilizado">D1 Utilizado</label>
                            <input type="number" id="d1Utilizado" name="D1_Utilizado" step="0.01" min="0" value="0">
                        </div>
                    </div>

                    <!-- Development Component 2 -->
                    <div class="form-section">
                        <h3>Componente de Desarrollo 2</h3>
                        <div class="form-group">
                            <label for="d2Componente">D2 Componente</label>
                            <input type="text" id="d2Componente" name="D2_Componente" placeholder="">
                        </div>
                        <div class="form-group">
                            <label for="d2Subcategoria">D2 Subcategoría</label>
                            <input type="text" id="d2Subcategoria" name="D2_Subcategoria" placeholder="">
                        </div>
                        <div class="form-group">
                            <label for="d2Codigo">D2 Código</label>
                            <input type="text" id="d2Codigo" name="D2_Codigo" placeholder="">
                        </div>
                        <div class="form-group">
                            <label for="d2Utilizado">D2 Utilizado</label>
                            <input type="number" id="d2Utilizado" name="D2_Utilizado" step="0.01" min="0" value="0">
                        </div>
                    </div>

                    <!-- Development Component 3 -->
                    <div class="form-section">
                        <h3>Componente de Desarrollo 3</h3>
                        <div class="form-group">
                            <label for="d3Componente">D3 Componente</label>
                            <input type="text" id="d3Componente" name="D3_Componente" placeholder="">
                        </div>
                        <div class="form-group">
                            <label for="d3Subcategoria">D3 Subcategoría</label>
                            <input type="text" id="d3Subcategoria" name="D3_Subcategoria" placeholder="">
                        </div>
                        <div class="form-group">
                            <label for="d3Codigo">D3 Código</label>
                            <input type="text" id="d3Codigo" name="D3_Codigo" placeholder="">
                        </div>
                        <div class="form-group">
                            <label for="d3Utilizado">D3 Utilizado</label>
                            <input type="number" id="d3Utilizado" name="D3_Utilizado" step="0.01" min="0" value="0">
                        </div>
                    </div>

                    <!-- Legal Expenses -->
                    <div class="form-section">
                        <h3>Gastos Legales</h3>
                        <div class="form-group">
                            <label for="gastosLegales">Pago de Gastos Legales</label>
                            <input type="number" id="gastosLegales" name="Pago_de_Gastos_Legales" step="0.01" min="0" value="0">
                        </div>
                    </div>

                    <div class="form-actions">
                        <button type="button" class="btn btn-secondary" onclick="clearForm(document.getElementById('aperturarForm'))">
                            Limpiar
                        </button>
                        <button type="submit" class="btn btn-primary">
                            Crear Registro
                        </button>
                    </div>
                </form>
            </div>
        `;
    }

    getRenovacionContent() {
        return `
            <nav class="back-nav">
                <a href="#" class="back-link" onclick="router.navigateTo('index')">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="m15 18-6-6 6-6"/>
                    </svg>
                    Volver al inicio
                </a>
            </nav>

            <div class="search-container">
                <div class="search-section">
                    <h3>Buscar Registro para Renovar</h3>
                    <div class="search-form">
                        <div class="form-group">
                            <label for="cifInput">CIF</label>
                            <input type="text" id="cifInput" placeholder="Ingrese el CIF">
                        </div>
                        <div class="form-group">
                            <label for="mesSelect">Mes</label>
                            <select id="mesSelect" disabled>
                                <option value="">Seleccione un mes…</option>
                            </select>
                        </div>
                        <button type="button" class="btn btn-primary" id="loadMasterBtn">Cargar</button>
                    </div>
                </div>

                <div id="searchResults" class="search-results" style="display: none;"></div>

                <div id="renovacionFormContainer" class="renovacion-form-container" style="display: none;">
                    <h3>Renovar Registro</h3>
                    <form id="renovacionForm" class="form-grid">
                        <input type="hidden" id="masterKey" name="Key" />
                        <!-- Basic Information -->
                        <div class="form-section">
                            <h3>Información Básica</h3>
                            <div class="form-group">
                                <label for="renovacionCif">CIF *</label>
                                <input type="text" id="renovacionCif" name="CIF" required readonly>
                            </div>
                            <div class="form-group">
                                <label for="renovacionMes">Mes *</label>
                                <input type="number" id="renovacionMes" name="Mes" required readonly>
                            </div>
                            <div class="form-group">
                                <label for="renovacionNombreCliente">Nombre del Cliente *</label>
                                <input type="text" id="renovacionNombreCliente" name="Nombre_del_cliente" required>
                            </div>
                            <div class="form-group">
                                <label for="renovacionPais">País</label>
                                <input type="text" id="renovacionPais" name="Pais" placeholder="PA">
                            </div>
                            <div class="form-group">
                                <label for="renovacionClienteExistente">Cliente Existente</label>
                                <select id="renovacionClienteExistente" name="Cliente_Existente">
                                    <option value="">Seleccionar...</option>
                                    <option value="Sí">Sí</option>
                                    <option value="No">No</option>
                                </select>
                            </div>
                        </div>
                        <!-- ... existing sections remain ... -->
                        <div class="form-actions">
                            <button type="button" class="btn btn-secondary" onclick="cancelRenovacion()">Cancelar</button>
                            <button type="submit" class="btn btn-primary">Renovar Registro</button>
                        </div>
                    </form>
                </div>
            </div>
        `;
    }

    getHojaDesembolsoContent() {
        return `
            <nav class="back-nav">
                <a href="#" class="back-link" onclick="router.navigateTo('index')">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="m15 18-6-6 6-6"/>
                    </svg>
                    Volver al inicio
                </a>
            </nav>

            <div class="search-container">
                <div class="search-section">
                    <h3>Buscar Hoja de Desembolso</h3>
                    <div class="search-form">
                        <div class="form-group">
                            <label for="searchCif">CIF</label>
                            <input type="number" id="searchCif" placeholder="Ingrese el CIF">
                        </div>
                        <div class="form-group">
                            <label for="searchMes">Mes</label>
                            <input type="number" id="searchMes" placeholder="Ingrese el mes (1-12)">
                        </div>
                        <div class="form-group">
                            <label for="searchSecuencia">Secuencia</label>
                            <input type="number" id="searchSecuencia" placeholder="Ingrese la secuencia">
                        </div>
                        <button type="button" class="btn btn-primary" onclick="searchCombinedData()">
                            Buscar
                        </button>
                    </div>
                </div>

                <div id="combinedResults" class="combined-results" style="display: none;">
                    <h3>Hoja de Desembolso</h3>
                    <div id="combinedDataContainer"></div>
                </div>
            </div>
        `;
    }

    updateNavigationState() {
        const currentRoute = this.currentRoute;
        console.log('Current route:', currentRoute);
    }

    initializeRouteEventListeners(route) {
        switch (route) {
            case 'login':
                this.initializeLoginListeners();
                break;
            case 'ingresar':
                this.initializeIngresarListeners();
                break;
            case 'modificar':
                this.initializeModificarListeners();
                break;
            case 'aperturar':
                this.initializeAperturarListeners();
                break;
            case 'renovacion':
                this.initializeRenovacionListeners();
                break;
            case 'hoja-desembolso':
                this.initializeHojaDesembolsoListeners();
                break;
        }
    }

    initializeLoginListeners() {
        const form = document.getElementById('loginForm');
        if (form) {
            form.addEventListener('submit', this.handleLoginSubmit.bind(this));
        }
    }

    initializeIngresarListeners() {
        const form = document.getElementById('ingresarForm');
        if (form) {
            form.addEventListener('submit', this.handleIngresarSubmit.bind(this));
        }
    }

    initializeModificarListeners() {
        const cifInput = document.getElementById('cifInput');
        const secuenciaSelect = document.getElementById('secuenciaSelect');
        const loadBtn = document.getElementById('loadCortaBtn');

        if (cifInput) {
            const onCifChange = async () => {
                const cif = cifInput.value.trim();
                secuenciaSelect.innerHTML = '<option value="">Seleccione secuencia…</option>';
                secuenciaSelect.disabled = true;
                document.getElementById('searchResults').style.display = 'none';
                if (!cif) return;
                try {
                    // API-CALL
                    setLoading(loadBtn, true);
                    const list = await API.fetchSecuenciasByCif(cif);
                    if (Array.isArray(list) && list.length) {
                        list.forEach(sec => {
                            const opt = document.createElement('option');
                            opt.value = sec;
                            opt.textContent = sec;
                            secuenciaSelect.appendChild(opt);
                        });
                        secuenciaSelect.disabled = false;
                    } else {
                        showToast('No hay secuencias para este CIF', 'warning');
                    }
                } catch (err) {
                    handleError(err, 'Error al listar secuencias');
                } finally {
                    setLoading(loadBtn, false);
                }
            };
            cifInput.addEventListener('input', onCifChange);
            cifInput.addEventListener('change', onCifChange);
        }

        if (secuenciaSelect) {
            secuenciaSelect.addEventListener('change', async () => {
                const cif = cifInput.value.trim();
                const sec = secuenciaSelect.value;
                if (!cif || !sec) return;
                try {
                    // API-CALL
                    setLoading(loadBtn, true);
                    const rec = await API.fetchCortaByCifSecuencia(cif, sec);
                    // Show edit form and populate
                    document.getElementById('searchResults').style.display = 'none';
                    const edit = document.getElementById('editFormContainer');
                    edit.style.display = 'block';
                    populateCortaEditForm(rec);
                } catch (err) {
                    handleError(err, 'Error al obtener registro');
                    cancelEdit();
                } finally {
                    setLoading(loadBtn, false);
                }
            });
        }

        const form = document.getElementById('modificarForm');
        if (form) {
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                await updateHdCorta();
            });
        }
    }

    initializeAperturarListeners() {
        const form = document.getElementById('aperturarForm');
        if (form) {
            form.addEventListener('submit', this.handleAperturarSubmit.bind(this));
        }
    }

    initializeRenovacionListeners() {
        const cifInput = document.getElementById('cifInput');
        const mesSelect = document.getElementById('mesSelect');
        const loadBtn = document.getElementById('loadMasterBtn');

        if (cifInput) {
            const onCifChange = async () => {
                const cif = cifInput.value.trim();
                mesSelect.innerHTML = '<option value="">Seleccione un mes…</option>';
                mesSelect.disabled = true;
                document.getElementById('searchResults').style.display = 'none';
                if (!cif) return;
                try {
                    // API-CALL
                    setLoading(loadBtn, true);
                    const meses = await API.fetchMesesByCif(cif);
                    if (Array.isArray(meses) && meses.length) {
                        meses.forEach(m => {
                            const opt = document.createElement('option');
                            opt.value = m;
                            opt.textContent = m;
                            mesSelect.appendChild(opt);
                        });
                        mesSelect.disabled = false;
                    } else {
                        showToast('No hay meses para este CIF', 'warning');
                    }
                } catch (err) {
                    handleError(err, 'Error al listar meses');
                } finally {
                    setLoading(loadBtn, false);
                }
            };
            cifInput.addEventListener('input', onCifChange);
            cifInput.addEventListener('change', onCifChange);
        }

        if (mesSelect) {
            mesSelect.addEventListener('change', async () => {
                const cif = cifInput.value.trim();
                const mes = mesSelect.value;
                if (!cif || !mes) return;
                try {
                    // API-CALL
                    setLoading(loadBtn, true);
                    const rec = await API.fetchMasterByCifMes(cif, mes);
                    // Show form and populate
                    document.getElementById('searchResults').style.display = 'none';
                    const cont = document.getElementById('renovacionFormContainer');
                    cont.style.display = 'block';
                    populateMasterEditForm(rec);
                } catch (err) {
                    handleError(err, 'Error al obtener registro');
                    cancelRenovacion();
                } finally {
                    setLoading(loadBtn, false);
                }
            });
        }

        const form = document.getElementById('renovacionForm');
        if (form) {
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                await updateHdMaster();
            });
        }
    }

    initializeHojaDesembolsoListeners() {
        // Will be implemented when needed
    }

    async handleIngresarSubmit(e) {
        e.preventDefault();
        
        const form = e.target;
        const submitBtn = form.querySelector('button[type="submit"]');
        
        try {
            setLoading(submitBtn, true);
            
            const formData = getFormData(form);
            
            // Validate required fields
            validateRequired(formData.CIF, 'CIF');
            validateRequired(formData.Secuencia, 'Secuencia');
            validateRequired(formData.Cod_Producto, 'Código de Producto');
            validateRequired(formData.Monto_préstamo, 'Monto Préstamo');
            validateRequired(formData.Tipo_Tasa, 'Tipo de Tasa');
            validateRequired(formData.FECI, 'FECI');
            validateRequired(formData.Tipo_Comisión, 'Tipo de Comisión');
            validateRequired(formData.Forma_Pago, 'Forma de Pago');
            validateRequired(formData.Nombre_Beneficiario, 'Nombre Beneficiario');
            
            // Validate numeric fields
            const data = {
                CIF: formData.CIF,
                Secuencia: validateNumber(formData.Secuencia, 'Secuencia'),
                Cod_Producto: formData.Cod_Producto,
                Tipo_Tasa: formData.Tipo_Tasa,
                Tasa_Interes_Fija: formData.Tasa_Interes_Fija ? validateNumber(formData.Tasa_Interes_Fija, 'Tasa de Interés Fija') : null,
                Tasa_Interes_Indexada: formData.Tasa_Interes_Indexada || null,
                Spread: formData.Spread ? validateNumber(formData.Spread, 'Spread') : null,
                Tasa_Mínima: formData.Tasa_Mínima ? validateNumber(formData.Tasa_Mínima, 'Tasa Mínima') : null,
                FECI: formData.FECI,
                No_cobro_de_Feci: formData.No_cobro_de_Feci || null,
                Comentarios: formData.Comentarios || '',
                Monto_préstamo: validateNumber(formData.Monto_préstamo, 'Monto Préstamo'),
                Tipo_Comisión: formData.Tipo_Comisión,
                Comision_Fija: formData.Comision_Fija ? validateNumber(formData.Comision_Fija, 'Comisión Fija') : 0,
                Comisión__P: formData.Comisión__P ? validateNumber(formData.Comisión__P, 'Comisión Porcentaje') : 0,
                Docs_Notaria: formData.Docs_Notaria ? validateNumber(formData.Docs_Notaria, 'Documentos Notaría') : 0,
                Conf_Doc_Legal: formData.Conf_Doc_Legal ? validateNumber(formData.Conf_Doc_Legal, 'Conf. Doc. Legal') : 0,
                Timbre: formData.Timbre || 'N/A',
                No_Cobro_Notaria: formData.No_Cobro_Notaria || null,
                Terminos: formData.Terminos || '',
                Forma_Pago: formData.Forma_Pago,
                Instr_des: formData.Instr_des ? validateNumber(formData.Instr_des, 'Instr. Des.') : 0,
                Numero_cuenta: formData.Numero_cuenta ? validateNumber(formData.Numero_cuenta, 'Número de Cuenta') : null,
                Nombre_Beneficiario: formData.Nombre_Beneficiario,
                C1_F_Revision__Tasa: formData.C1_F_Revision__Tasa || '',
                C2_F_Revision__Tasa: formData.C2_F_Revision__Tasa || '',
                C3_F_Revision__Tasa: formData.C3_F_Revision__Tasa || '',
                C1_Fecha_Valor: formData.C1_Fecha_Valor || null,
                C2_Fecha_Valor: formData.C2_Fecha_Valor || null,
                C3_Fecha_Valor: formData.C3_Fecha_Valor || null,
                C1_Fech__plan_de_pago: formData.C1_Fech__plan_de_pago || null,
                C2_Fech__plan_de_pago: formData.C2_Fech__plan_de_pago || null,
                C3_Fech__plan_de_pago: formData.C3_Fech__plan_de_pago || null,
                Elaborador_pór: formData.Elaborador_pór || '',
                Aurotizado_por: formData.Aurotizado_por || '',
                Pais_Riesgo: formData.Pais_Riesgo || '',
                Tipo_Documento: formData.Tipo_Documento || '',
                Debito_Gasto: formData.Debito_Gasto || '',
                Monto_Acreditar: formData.Monto_Acreditar ? validateNumber(formData.Monto_Acreditar, 'Monto a Acreditar') : 0,
                C1_F_VEN: formData.C1_F_VEN || '',
                C2_F_VEN: formData.C2_F_VEN || '',
                C3_F_VEN: formData.C3_F_VEN || ''
            };
            
            // API-CALL
            await API.createCorta(data);
            
            showToast('Registro creado exitosamente', 'success');
            clearForm(form);
            
        } catch (error) {
            handleError(error, 'Error al crear el registro');
        } finally {
            setLoading(submitBtn, false);
        }
    }

    async handleAperturarSubmit(e) {
        e.preventDefault();
        
        const form = e.target;
        const submitBtn = form.querySelector('button[type="submit"]');
        
        try {
            setLoading(submitBtn, true);
            
            const formData = getFormData(form);
            
            // Validate required fields
            validateRequired(formData.CIF, 'CIF');
            validateRequired(formData.Mes, 'Mes');
            validateRequired(formData.Nombre_del_cliente, 'Nombre del Cliente');
            validateRequired(formData.Forma_de_Pago, 'Forma de Pago');
            
            // Validate numeric fields
            const data = {
                CIF: formData.CIF,
                Mes: validateNumber(formData.Mes, 'Mes'),
                Nombre_del_cliente: formData.Nombre_del_cliente,
                Pais: formData.Pais || '',
                Cliente_Existente: formData.Cliente_Existente || null,
                Branch: formData.Branch || '',
                Codigo_Oficial: formData.Codigo_Oficial || '',
                Oficial_Secundario: formData.Oficial_Secundario || '',
                Tipo_de_financiamiento: formData.Tipo_de_financiamiento || '',
                Forma_de_Pago: formData.Forma_de_Pago,
                Tipo_de_Plan_1: formData.Tipo_de_Plan_1 || '',
                Ciclo_1: formData.Ciclo_1 || '',
                M_Cuota_1: formData.M_Cuota_1 ? validateNumber(formData.M_Cuota_1, 'Monto Cuota 1') : 0,
                Tipo_de_Plan_2: formData.Tipo_de_Plan_2 || '',
                Ciclo_2: formData.Ciclo_2 || '',
                M_Cuota_2: formData.M_Cuota_2 ? validateNumber(formData.M_Cuota_2, 'Monto Cuota 2') : 0,
                Tipo_de_Plan_3: formData.Tipo_de_Plan_3 || '',
                Ciclo_3: formData.Ciclo_3 || '',
                M_Cuota_3: formData.M_Cuota_3 ? validateNumber(formData.M_Cuota_3, 'Monto Cuota 3') : 0,
                Fondeador: formData.Fondeador || '',
                Tipo_de_Cliente: formData.Tipo_de_Cliente || '',
                Componente_de_Género: formData.Componente_de_Género || '',
                D1_Componente: formData.D1_Componente || '',
                D1_Subcategoria: formData.D1_Subcategoria || '',
                D1_Codigo: formData.D1_Codigo || '',
                D1_Utilizado: formData.D1_Utilizado ? validateNumber(formData.D1_Utilizado, 'D1 Utilizado') : 0,
                D2_Componente: formData.D2_Componente || '',
                D2_Subcategoria: formData.D2_Subcategoria || '',
                D2_Codigo: formData.D2_Codigo || '',
                D2_Utilizado: formData.D2_Utilizado ? validateNumber(formData.D2_Utilizado, 'D2 Utilizado') : 0,
                D3_Componente: formData.D3_Componente || '',
                D3_Subcategoria: formData.D3_Subcategoria || '',
                D3_Codigo: formData.D3_Codigo || '',
                D3_Utilizado: formData.D3_Utilizado ? validateNumber(formData.D3_Utilizado, 'D3 Utilizado') : 0,
                Pago_de_Gastos_Legales: formData.Pago_de_Gastos_Legales ? validateNumber(formData.Pago_de_Gastos_Legales, 'Pago de Gastos Legales') : 0
            };
            
            // API-CALL
            await API.createMaster(data);
            
            showToast('Registro creado exitosamente', 'success');
            clearForm(form);
            
        } catch (error) {
            handleError(error, 'Error al crear el registro');
        } finally {
            setLoading(submitBtn, false);
        }
    }

    async handleLoginSubmit(e) {
        e.preventDefault();
        const form = e.target;
        const submitBtn = form.querySelector('button[type="submit"]');
        const { username, password } = getFormData(form);

        try {
            setLoading(submitBtn, true);
            // API-CALL
            const response = await API.login(username, password);
            if (response.token) {
                this.login(response.token);
            } else {
                throw new Error('Respuesta de login inválida');
            }
        } catch (error) {
            handleError(error, 'Error al iniciar sesión');
        } finally {
            setLoading(submitBtn, false);
        }
    }

    checkAuth() {
        // Development-only: Allow bypassing auth with a URL parameter
        const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.get('dev') === 'true') {
            console.warn('Authentication bypassed in development mode.');
            return true;
        }
        return !!localStorage.getItem('jwt_token');
    }

    login(token) {
        localStorage.setItem('jwt_token', token);
        this.isAuthenticated = true;
        this.navigateTo('index');
    }

    logout() {
        localStorage.removeItem('jwt_token');
        this.isAuthenticated = false;
        this.navigateTo('login');
    }
}

// Initialize the SPA router
let router;

// Legacy navigation function (kept for compatibility)
function navigateTo(page) {
    if (router) {
        router.navigateTo(page);
    } else {
        window.location.hash = page === 'index' ? '' : `#${page}`;
    }
}

// Search functions for different views
async function searchHdCorta() {
    const cif = document.getElementById('searchCif').value;
    const secuencia = document.getElementById('searchSecuencia').value;
    
    if (!cif || !secuencia) {
        showToast('Por favor ingrese CIF y Secuencia', 'error');
        return;
    }
    
    try {
        const result = await hdCortaAPI.getByCifAndSequence(cif, secuencia);
        
        if (result) {
            displayHdCortaResult(result);
            document.getElementById('searchResults').style.display = 'block';
        } else {
            showToast('No se encontró el registro', 'error');
        }
    } catch (error) {
        handleError(error, 'Error al buscar el registro');
    }
}

async function searchHdMaster() {
    const cif = document.getElementById('searchCif').value;
    const mes = document.getElementById('searchMes').value;
    
    if (!cif || !mes) {
        showToast('Por favor ingrese CIF y Mes', 'error');
        return;
    }
    
    try {
        const result = await hdMasterAPI.getByCifAndMonth(cif, mes);
        
        if (result) {
            displayHdMasterResult(result);
            document.getElementById('searchResults').style.display = 'block';
        } else {
            showToast('No se encontró el registro', 'error');
        }
    } catch (error) {
        handleError(error, 'Error al buscar el registro');
    }
}

async function searchCombinedData() {
    const cif = document.getElementById('searchCif').value;
    const mes = document.getElementById('searchMes').value;
    const secuencia = document.getElementById('searchSecuencia').value;
    
    if (!cif || !mes || !secuencia) {
        showToast('Por favor ingrese CIF, Mes y Secuencia', 'error');
        return;
    }
    
    try {
        // API-CALL
        const result = await API.getCombinedData(cif, mes, secuencia);
        
        if (result) {
            displayCombinedResult(result);
            document.getElementById('combinedResults').style.display = 'block';
        } else {
            showToast('No se encontraron datos combinados', 'error');
        }
    } catch (error) {
        handleError(error, 'Error al buscar datos combinados');
    }
}

function displayHdCortaResult(data) {
    const resultsContainer = document.getElementById('resultsContainer');
    const editFormContainer = document.getElementById('editFormContainer');
    
    resultsContainer.innerHTML = `
        <div class="result-item">
            <h4>Registro encontrado</h4>
            <p><strong>CIF:</strong> ${data.CIF}</p>
            <p><strong>Secuencia:</strong> ${data.Secuencia}</p>
            <p><strong>Código Producto:</strong> ${data.Cod_Producto}</p>
            <p><strong>Monto Préstamo:</strong> $${data.Monto_préstamo}</p>
            <button class="btn btn-primary" onclick="editHdCorta('${data.CIF}', ${data.Secuencia})">
                Editar
            </button>
        </div>
    `;
    
    document.getElementById('searchResults').style.display = 'block';
    editFormContainer.style.display = 'none';
}

function displayHdMasterResult(data) {
    const resultsContainer = document.getElementById('resultsContainer');
    const renovacionFormContainer = document.getElementById('renovacionFormContainer');
    
    resultsContainer.innerHTML = `
        <div class="result-item">
            <h4>Registro encontrado</h4>
            <p><strong>CIF:</strong> ${data.CIF}</p>
            <p><strong>Mes:</strong> ${data.Mes}</p>
            <p><strong>Nombre del Cliente:</strong> ${data.Nombre_del_cliente}</p>
            <p><strong>País:</strong> ${data.Pais || 'N/A'}</p>
            <button class="btn btn-primary" onclick="editHdMaster('${data.CIF}', ${data.Mes})">
                Renovar
            </button>
        </div>
    `;
    
    document.getElementById('searchResults').style.display = 'block';
    renovacionFormContainer.style.display = 'none';
}

function displayCombinedResult(result) {
    const container = document.getElementById('combinedDataContainer');
    const hdCorta = result.hdCorta || {};
    const hdMaster = result.hdMaster || {};
    const combined = result.combined || {};
    container.innerHTML = `
        <div class="combined-data">
            <div class="data-section">
                <h4>Datos HD_CORTA</h4>
                <p><strong>CIF:</strong> ${hdCorta.Cif || 'N/A'}</p>
                <p><strong>Secuencia:</strong> ${hdCorta.Secuencia || 'N/A'}</p>
                <p><strong>Producto:</strong> ${hdCorta.Cod_Producto || 'N/A'}</p>
                <p><strong>Monto Préstamo:</strong> ${formatCurrency(hdCorta.Monto_préstamo || 0)}</p>
            </div>
            <div class="data-section">
                <h4>Datos HD_MASTER</h4>
                <p><strong>CIF:</strong> ${hdMaster.Cif || 'N/A'}</p>
                <p><strong>Mes:</strong> ${hdMaster.Mes || 'N/A'}</p>
                <p><strong>Cliente:</strong> ${hdMaster.Nombre_del_cliente || 'N/A'}</p>
                <p><strong>Monto a Acreditar:</strong> ${formatCurrency(hdMaster.Monto_Acreditar || 0)}</p>
            </div>
            <div class="data-section">
                <h4>Resumen Combinado</h4>
                <p><strong>Forma de Pago:</strong> ${combined.formaPago || 'N/A'}</p>
                <p><strong>Gastos Legales:</strong> ${formatCurrency(combined.gastosLegales || 0)}</p>
                <p><strong>Comentarios:</strong> ${combined.comentarios || 'N/A'}</p>
            </div>
        </div>
    `;
}

function editHdCorta(cif, secuencia) {
    // Populate the edit form with the current data
    document.getElementById('editCif').value = cif;
    document.getElementById('editSecuencia').value = secuencia;
    
    // Show the edit form
    document.getElementById('searchResults').style.display = 'none';
    document.getElementById('editFormContainer').style.display = 'block';
    
    // Populate all fields with current data (you would fetch this from the API)
    // For now, we'll populate the basic fields
    document.getElementById('editCodProducto').value = '';
    document.getElementById('editMontoPrestamo').value = '';
    document.getElementById('editMontoAcreditar').value = '0';
    document.getElementById('editTipoTasa').value = '';
    document.getElementById('editTasaInteresFija').value = '';
    document.getElementById('editTasaInteresIndexada').value = '';
    document.getElementById('editSpread').value = '';
    document.getElementById('editTasaMinima').value = '';
    document.getElementById('editFeci').value = '';
    document.getElementById('editNoCobroFeci').value = '';
    document.getElementById('editTipoComision').value = '';
    document.getElementById('editComisionFija').value = '0';
    document.getElementById('editComisionPorcentaje').value = '0';
    document.getElementById('editDocsNotaria').value = '0';
    document.getElementById('editConfDocLegal').value = '0';
    document.getElementById('editTimbre').value = '';
    document.getElementById('editNoCobroNotaria').value = '';
    document.getElementById('editTerminos').value = '';
    document.getElementById('editFormaPago').value = '';
    document.getElementById('editInstrDes').value = '0';
    document.getElementById('editNumeroCuenta').value = '';
    document.getElementById('editNombreBeneficiario').value = '';
    document.getElementById('editC1RevisionTasa').value = '';
    document.getElementById('editC2RevisionTasa').value = '';
    document.getElementById('editC3RevisionTasa').value = '';
    document.getElementById('editC1FechaValor').value = '';
    document.getElementById('editC2FechaValor').value = '';
    document.getElementById('editC3FechaValor').value = '';
    document.getElementById('editC1FechaPlanPago').value = '';
    document.getElementById('editC2FechaPlanPago').value = '';
    document.getElementById('editC3FechaPlanPago').value = '';
    document.getElementById('editElaboradorPor').value = '';
    document.getElementById('editAutorizadoPor').value = '';
    document.getElementById('editPaisRiesgo').value = '';
    document.getElementById('editTipoDocumento').value = '';
    document.getElementById('editDebitoGasto').value = '';
    document.getElementById('editC1FVencimiento').value = '';
    document.getElementById('editC2FVencimiento').value = '';
    document.getElementById('editC3FVencimiento').value = '';
    document.getElementById('editComentarios').value = '';
}

function editHdMaster(cif, mes) {
    // Populate the edit form with the current data
    document.getElementById('renovacionCif').value = cif;
    document.getElementById('renovacionMes').value = mes;
    
    // Show the edit form
    document.getElementById('searchResults').style.display = 'none';
    document.getElementById('renovacionFormContainer').style.display = 'block';
    
    // Populate all fields with current data (you would fetch this from the API)
    // For now, we'll populate the basic fields
    document.getElementById('renovacionNombreCliente').value = '';
    document.getElementById('renovacionPais').value = '';
    document.getElementById('renovacionClienteExistente').value = '';
    document.getElementById('renovacionBranch').value = '';
    document.getElementById('renovacionCodigoOficial').value = '';
    document.getElementById('renovacionOficialSecundario').value = '';
    document.getElementById('renovacionTipoFinanciamiento').value = '';
    document.getElementById('renovacionFormaPago').value = '';
    document.getElementById('renovacionFondeador').value = '';
    document.getElementById('renovacionTipoCliente').value = '';
    document.getElementById('renovacionComponenteGenero').value = '';
    document.getElementById('renovacionTipoPlan1').value = '';
    document.getElementById('renovacionCiclo1').value = '';
    document.getElementById('renovacionMCuota1').value = '0';
    document.getElementById('renovacionTipoPlan2').value = '';
    document.getElementById('renovacionCiclo2').value = '';
    document.getElementById('renovacionMCuota2').value = '0';
    document.getElementById('renovacionTipoPlan3').value = '';
    document.getElementById('renovacionCiclo3').value = '';
    document.getElementById('renovacionMCuota3').value = '0';
    document.getElementById('renovacionD1Componente').value = '';
    document.getElementById('renovacionD1Subcategoria').value = '';
    document.getElementById('renovacionD1Codigo').value = '';
    document.getElementById('renovacionD1Utilizado').value = '0';
    document.getElementById('renovacionD2Componente').value = '';
    document.getElementById('renovacionD2Subcategoria').value = '';
    document.getElementById('renovacionD2Codigo').value = '';
    document.getElementById('renovacionD2Utilizado').value = '0';
    document.getElementById('renovacionD3Componente').value = '';
    document.getElementById('renovacionD3Subcategoria').value = '';
    document.getElementById('renovacionD3Codigo').value = '';
    document.getElementById('renovacionD3Utilizado').value = '0';
    document.getElementById('renovacionGastosLegales').value = '0';
}

async function updateHdCorta(data) {
    const form = document.getElementById('modificarForm');
    const submitBtn = form.querySelector('button[type="submit"]');
    
    try {
        setLoading(submitBtn, true);
        
        const formData = getFormData(form);
        
        // Validate required fields
        validateRequired(formData.CIF, 'CIF');
        validateRequired(formData.Secuencia, 'Secuencia');
        validateRequired(formData.Cod_Producto, 'Código de Producto');
        validateRequired(formData.Monto_préstamo, 'Monto Préstamo');
        validateRequired(formData.Tipo_Tasa, 'Tipo de Tasa');
        validateRequired(formData.FECI, 'FECI');
        validateRequired(formData.Tipo_Comisión, 'Tipo de Comisión');
        validateRequired(formData.Forma_Pago, 'Forma de Pago');
        validateRequired(formData.Nombre_Beneficiario, 'Nombre Beneficiario');
        
        validateRequired(formData.Key, 'Key del registro');
        const updateData = {
            CIF: formData.CIF,
            Secuencia: validateNumber(formData.Secuencia, 'Secuencia'),
            Cod_Producto: formData.Cod_Producto,
            Tipo_Tasa: formData.Tipo_Tasa,
            Tasa_Interes_Fija: formData.Tasa_Interes_Fija ? validateNumber(formData.Tasa_Interes_Fija, 'Tasa de Interés Fija') : null,
            Tasa_Interes_Indexada: formData.Tasa_Interes_Indexada || null,
            Spread: formData.Spread ? validateNumber(formData.Spread, 'Spread') : null,
            Tasa_Mínima: formData.Tasa_Mínima ? validateNumber(formData.Tasa_Mínima, 'Tasa Mínima') : null,
            FECI: formData.FECI,
            No_cobro_de_Feci: formData.No_cobro_de_Feci || null,
            Comentarios: formData.Comentarios || '',
            Monto_préstamo: validateNumber(formData.Monto_préstamo, 'Monto Préstamo'),
            Tipo_Comisión: formData.Tipo_Comisión,
            Comision_Fija: formData.Comision_Fija ? validateNumber(formData.Comision_Fija, 'Comisión Fija') : 0,
            Comisión__P: formData.Comisión__P ? validateNumber(formData.Comisión__P, 'Comisión Porcentaje') : 0,
            Docs_Notaria: formData.Docs_Notaria ? validateNumber(formData.Docs_Notaria, 'Documentos Notaría') : 0,
            Conf_Doc_Legal: formData.Conf_Doc_Legal ? validateNumber(formData.Conf_Doc_Legal, 'Conf. Doc. Legal') : 0,
            Timbre: formData.Timbre || 'N/A',
            No_Cobro_Notaria: formData.No_Cobro_Notaria || null,
            Terminos: formData.Terminos || '',
            Forma_Pago: formData.Forma_Pago,
            Instr_des: formData.Instr_des ? validateNumber(formData.Instr_des, 'Instr. Des.') : 0,
            Numero_cuenta: formData.Numero_cuenta ? validateNumber(formData.Numero_cuenta, 'Número de Cuenta') : null,
            Nombre_Beneficiario: formData.Nombre_Beneficiario,
            C1_F_Revision__Tasa: formData.C1_F_Revision__Tasa || '',
            C2_F_Revision__Tasa: formData.C2_F_Revision__Tasa || '',
            C3_F_Revision__Tasa: formData.C3_F_Revision__Tasa || '',
            C1_Fecha_Valor: formData.C1_Fecha_Valor || null,
            C2_Fecha_Valor: formData.C2_Fecha_Valor || null,
            C3_Fecha_Valor: formData.C3_Fecha_Valor || null,
            C1_Fech__plan_de_pago: formData.C1_Fech__plan_de_pago || null,
            C2_Fech__plan_de_pago: formData.C2_Fech__plan_de_pago || null,
            C3_Fech__plan_de_pago: formData.C3_Fech__plan_de_pago || null,
            Elaborador_pór: formData.Elaborador_pór || '',
            Aurotizado_por: formData.Aurotizado_por || '',
            Pais_Riesgo: formData.Pais_Riesgo || '',
            Tipo_Documento: formData.Pais_Riesgo || '',
            Debito_Gasto: formData.Debito_Gasto || '',
            Monto_Acreditar: formData.Monto_Acreditar ? validateNumber(formData.Monto_Acreditar, 'Monto a Acreditar') : 0,
            C1_F_VEN: formData.C1_F_VEN || '',
            C2_F_VEN: formData.C2_F_VEN || '',
            C3_F_VEN: formData.C3_F_VEN || ''
        };
        
        // API-CALL
        await API.updateCortaByKey(formData.Key, updateData);
        
        showToast('Registro actualizado exitosamente', 'success');
        cancelEdit();
        
    } catch (error) {
        handleError(error, 'Error al actualizar el registro');
    } finally {
        setLoading(submitBtn, false);
    }
}

async function updateHdMaster(data) {
    const form = document.getElementById('renovacionForm');
    const submitBtn = form.querySelector('button[type="submit"]');
    
    try {
        setLoading(submitBtn, true);
        
        const formData = getFormData(form);
        
        // Validate required fields
        validateRequired(formData.CIF, 'CIF');
        validateRequired(formData.Mes, 'Mes');
        validateRequired(formData.Nombre_del_cliente, 'Nombre del Cliente');
        validateRequired(formData.Forma_de_Pago, 'Forma de Pago');
        
        validateRequired(formData.Key, 'Key del registro');
        const updateData = {
            CIF: formData.CIF,
            Mes: validateNumber(formData.Mes, 'Mes'),
            Nombre_del_cliente: formData.Nombre_del_cliente,
            Pais: formData.Pais || '',
            Cliente_Existente: formData.Cliente_Existente || null,
            Branch: formData.Branch || '',
            Codigo_Oficial: formData.Codigo_Oficial || '',
            Oficial_Secundario: formData.Oficial_Secundario || '',
            Tipo_de_financiamiento: formData.Tipo_de_financiamiento || '',
            Forma_de_Pago: formData.Forma_de_Pago,
            Tipo_de_Plan_1: formData.Tipo_de_Plan_1 || '',
            Ciclo_1: formData.Ciclo_1 || '',
            M_Cuota_1: formData.M_Cuota_1 ? validateNumber(formData.M_Cuota_1, 'Monto Cuota 1') : 0,
            Tipo_de_Plan_2: formData.Tipo_de_Plan_2 || '',
            Ciclo_2: formData.Ciclo_2 || '',
            M_Cuota_2: formData.M_Cuota_2 ? validateNumber(formData.M_Cuota_2, 'Monto Cuota 2') : 0,
            Tipo_de_Plan_3: formData.Tipo_de_Plan_3 || '',
            Ciclo_3: formData.Ciclo_3 || '',
            M_Cuota_3: formData.M_Cuota_3 ? validateNumber(formData.M_Cuota_3, 'Monto Cuota 3') : 0,
            Fondeador: formData.Fondeador || '',
            Tipo_de_Cliente: formData.Tipo_de_Cliente || '',
            Componente_de_Género: formData.Componente_de_Género || '',
            D1_Componente: formData.D1_Componente || '',
            D1_Subcategoria: formData.D1_Subcategoria || '',
            D1_Codigo: formData.D1_Codigo || '',
            D1_Utilizado: formData.D1_Utilizado ? validateNumber(formData.D1_Utilizado, 'D1 Utilizado') : 0,
            D2_Componente: formData.D2_Componente || '',
            D2_Subcategoria: formData.D2_Subcategoria || '',
            D2_Codigo: formData.D2_Codigo || '',
            D2_Utilizado: formData.D2_Utilizado ? validateNumber(formData.D2_Utilizado, 'D2 Utilizado') : 0,
            D3_Componente: formData.D3_Componente || '',
            D3_Subcategoria: formData.D3_Subcategoria || '',
            D3_Codigo: formData.D3_Codigo || '',
            D3_Utilizado: formData.D3_Utilizado ? validateNumber(formData.D3_Utilizado, 'D3 Utilizado') : 0,
            Pago_de_Gastos_Legales: formData.Pago_de_Gastos_Legales ? validateNumber(formData.Pago_de_Gastos_Legales, 'Pago de Gastos Legales') : 0
        };
        
        // API-CALL
        await API.updateMasterByKey(formData.Key, updateData);
        
        showToast('Registro renovado exitosamente', 'success');
        cancelRenovacion();
        
    } catch (error) {
        handleError(error, 'Error al renovar el registro');
    } finally {
        setLoading(submitBtn, false);
    }
}

// Toast notification system
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.remove();
    }, 4000);
}

// Form validation helpers
function validateNumber(value, fieldName) {
    const num = parseFloat(value);
    if (isNaN(num)) {
        throw new Error(`${fieldName} debe ser un número válido`);
    }
    return num;
}

function validateRequired(value, fieldName) {
    if (!value || value.toString().trim() === '') {
        throw new Error(`${fieldName} es requerido`);
    }
    return value;
}

// Loading state management
function setLoading(element, isLoading) {
    if (isLoading) {
        element.classList.add('loading');
        element.disabled = true;
    } else {
        element.classList.remove('loading');
        element.disabled = false;
    }
}

// Form helpers
function getFormData(form) {
    const formData = new FormData(form);
    const data = {};
    for (const [key, value] of formData.entries()) {
        data[key] = value;
    }
    return data;
}

function clearForm(form) {
    form.reset();
}

// Search result handlers
function displaySearchResults(results, container, onSelect) {
    container.innerHTML = '';
    
    if (!results || results.length === 0) {
        container.innerHTML = '<div class="search-result-item">No se encontraron resultados</div>';
        return;
    }
    
    results.forEach(item => {
        const div = document.createElement('div');
        div.className = 'search-result-item';
        div.innerHTML = `
            <div style="font-weight: 500;">${item.displayText}</div>
            <div style="font-size: 0.875rem; color: var(--muted-foreground); margin-top: 0.25rem;">
                ${item.subtitle || ''}
            </div>
        `;
        div.addEventListener('click', () => onSelect(item));
        container.appendChild(div);
    });
}

// Utility functions
function formatCurrency(amount) {
    return new Intl.NumberFormat('es-ES', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

function formatDate(date) {
    return new Intl.DateTimeFormat('es-ES').format(new Date(date));
}

// Error handling
function handleError(error, defaultMessage = 'Ha ocurrido un error') {
    console.error('Error:', error);
    const message = error.message || defaultMessage;
    showToast(message, 'error');
}

function cancelEdit() {
    var edit = document.getElementById('editFormContainer');
    var results = document.getElementById('searchResults');
    if (edit) edit.style.display = 'none';
    if (results) results.style.display = 'none';
}

function cancelRenovacion() {
    var renov = document.getElementById('renovacionFormContainer');
    var results = document.getElementById('searchResults');
    if (renov) renov.style.display = 'none';
    if (results) results.style.display = 'none';
}

// Initialize common functionality when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    if (!document.getElementById('toast-container')) {
        const container = document.createElement('div');
        container.id = 'toast-container';
        document.body.appendChild(container);
    }

    router = new SPARouter();
});

// --- Utilities for UX state ---
function debounce(fn, ms) { let t; return function() { const args = arguments; clearTimeout(t); t = setTimeout(() => fn.apply(this, args), ms); }; }

function setSelectLoading(selectEl, isLoading, placeholderLoading = 'Cargando…') {
    if (!selectEl) return;
    selectEl.disabled = true;
    if (isLoading) {
        selectEl.innerHTML = `<option>${placeholderLoading}</option>`;
    }
}

function fillSelect(selectEl, items, placeholder = 'Seleccione…') {
    if (!selectEl) return;
    selectEl.innerHTML = '';
    const ph = document.createElement('option');
    ph.value = '';
    ph.textContent = placeholder;
    selectEl.appendChild(ph);
    if (Array.isArray(items)) {
        items.forEach(v => {
            const opt = document.createElement('option');
            opt.value = v;
            opt.textContent = v;
            selectEl.appendChild(opt);
        });
    }
    selectEl.disabled = !(items && items.length);
}

function setFormEnabled(formEl, enabled) {
    if (!formEl) return;
    const elements = formEl.querySelectorAll('input, select, textarea, button');
    elements.forEach(el => { if (el.id !== 'renovacionCif' && el.id !== 'renovacionMes' && el.id !== 'editCif' && el.id !== 'editSecuencia') el.disabled = !enabled; });
}