// ==========================================================================
// LÓGICA DE CONTROL - PLANTILLA DE FACTURA INTELIGENTE
// 
// AVISO DE COPYRIGHT / DERECHOS DE AUTOR
// © 2026 Joan Sebastian. Todos los derechos reservados.
// Este código fuente es propiedad de Joan Sebastian.
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
    // Selectores DOM
    const itemsTbody = document.getElementById('items-tbody');
    const btnAddItem = document.getElementById('btn-add-item');
    const subtotalVal = document.getElementById('subtotal-val');
    const ivaVal = document.getElementById('iva-val');
    const totalVal = document.getElementById('total-val');
    const ivaLabelText = document.getElementById('iva-label-text');
    
    // Botones de acción
    const btnPrint = document.getElementById('btn-print');
    const btnSave = document.getElementById('btn-save');
    const btnLoadDemo = document.getElementById('btn-load-demo');
    const btnClear = document.getElementById('btn-clear');
    
    // Fechas
    const invoiceDateInput = document.getElementById('invoice-date');
    const invoiceDueDateInput = document.getElementById('invoice-due-date');

    // Selectores DOM del Logotipo (Imagen)
    const logoFileInput = document.getElementById('logo-file-input');
    const logoUploadBox = document.getElementById('logo-upload-box');
    const logoImagePreview = document.getElementById('logo-image-preview');
    const logoUploadPlaceholder = document.getElementById('logo-upload-placeholder');
    const btnRemoveLogo = document.getElementById('btn-remove-logo');

    // Inicialización del IVA
    const getSelectedIvaRate = () => {
        const selectedRadio = document.querySelector('input[name="iva-rate"]:checked');
        return selectedRadio ? parseFloat(selectedRadio.value) : 21;
    };

    // Formateador de moneda (Euro)
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(amount);
    };

    // Crear y añadir fila de material / concepto
    const addItemRow = (description = '', quantity = 1, unitPrice = 0.00) => {
        const row = document.createElement('tr');
        row.className = 'item-row';
        
        row.innerHTML = `
            <td class="col-desc">
                <input type="text" class="input-desc" placeholder="Descripción del material o servicio..." value="${description}">
            </td>
            <td class="col-qty">
                <input type="number" class="input-qty num-input" min="0" step="any" value="${quantity}">
            </td>
            <td class="col-price">
                <input type="number" class="input-price num-input" min="0" step="0.01" placeholder="0,00" value="${unitPrice > 0 ? unitPrice.toFixed(2) : ''}">
            </td>
            <td class="col-total">
                <span class="row-total-span">0,00 €</span>
            </td>
            <td class="col-actions">
                <button type="button" class="btn-delete-row" title="Eliminar fila">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                    </svg>
                </button>
            </td>
        `;
        
        // Elementos interactivos internos de la fila
        const descInput = row.querySelector('.input-desc');
        const qtyInput = row.querySelector('.input-qty');
        const priceInput = row.querySelector('.input-price');
        const deleteBtn = row.querySelector('.btn-delete-row');
        const rowTotalSpan = row.querySelector('.row-total-span');

        // Función para recalcular el total específico de esta fila
        const updateRowTotal = () => {
            const qty = parseFloat(qtyInput.value) || 0;
            const price = parseFloat(priceInput.value) || 0;
            const total = qty * price;
            rowTotalSpan.textContent = formatCurrency(total);
            calculateInvoiceTotals();
        };

        // Escuchar cambios en los inputs
        qtyInput.addEventListener('input', updateRowTotal);
        priceInput.addEventListener('input', updateRowTotal);
        descInput.addEventListener('input', () => {
            // Guarda dinámicamente si se desea en tiempo real o guarda cambios sencillos
        });

        // Eliminar fila
        deleteBtn.addEventListener('click', () => {
            row.remove();
            calculateInvoiceTotals();
        });

        itemsTbody.appendChild(row);
        updateRowTotal();
    };

    // Calcular los totales de la factura completa
    const calculateInvoiceTotals = () => {
        let subtotal = 0;
        const rows = itemsTbody.querySelectorAll('.item-row');
        
        rows.forEach(row => {
            const qtyInput = row.querySelector('.input-qty');
            const priceInput = row.querySelector('.input-price');
            const qty = parseFloat(qtyInput.value) || 0;
            const price = parseFloat(priceInput.value) || 0;
            subtotal += qty * price;
        });

        const ivaRate = getSelectedIvaRate();
        const ivaAmount = subtotal * (ivaRate / 100);
        const total = subtotal + ivaAmount;

        // Renderizar en el DOM
        subtotalVal.textContent = formatCurrency(subtotal);
        ivaLabelText.textContent = `IVA (${ivaRate}%)`;
        ivaVal.textContent = formatCurrency(ivaAmount);
        totalVal.textContent = formatCurrency(total);
    };

    // Establecer fechas por defecto
    const setDefaultDates = () => {
        const today = new Date();
        const yyyy = today.getFullYear();
        let mm = today.getMonth() + 1; // Enero es 0
        let dd = today.getDate();

        if (dd < 10) dd = '0' + dd;
        if (mm < 10) mm = '0' + mm;

        invoiceDateInput.value = `${yyyy}-${mm}-${dd}`;

        // Fecha de vencimiento a +15 días por defecto
        const dueDate = new Date();
        dueDate.setDate(today.getDate() + 15);
        const dueYyyy = dueDate.getFullYear();
        let dueMm = dueDate.getMonth() + 1;
        let dueDd = dueDate.getDate();

        if (dueDd < 10) dueDd = '0' + dueDd;
        if (dueMm < 10) dueMm = '0' + dueMm;

        invoiceDueDateInput.value = `${dueYyyy}-${dueMm}-${dueDd}`;
    };

    // Manejo de carga de imagen para el logotipo
    logoUploadBox.addEventListener('click', (e) => {
        if (e.target.closest('#btn-remove-logo')) {
            e.stopPropagation();
            removeLogo();
            return;
        }
        logoFileInput.click();
    });

    logoFileInput.addEventListener('change', () => {
        const file = logoFileInput.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                setLogoImage(e.target.result);
            };
            reader.readAsDataURL(file);
        }
    });

    const setLogoImage = (dataUrl) => {
        logoImagePreview.src = dataUrl;
        logoImagePreview.classList.remove('hidden');
        btnRemoveLogo.classList.remove('hidden');
        logoUploadPlaceholder.classList.add('hidden');
        logoUploadBox.classList.add('has-logo');
    };

    const removeLogo = () => {
        logoFileInput.value = '';
        logoImagePreview.src = '';
        logoImagePreview.classList.add('hidden');
        btnRemoveLogo.classList.add('hidden');
        logoUploadPlaceholder.classList.remove('hidden');
        logoUploadBox.classList.remove('has-logo');
    };

    // Escuchar cambios de IVA en el panel de control
    const ivaRadios = document.querySelectorAll('input[name="iva-rate"]');
    ivaRadios.forEach(radio => {
        radio.addEventListener('change', calculateInvoiceTotals);
    });

    // Añadir línea vacía
    btnAddItem.addEventListener('click', () => {
        addItemRow('', 1, 0);
    });

    // Limpiar factura
    const clearInvoice = () => {
        // Limpiar campos de texto editables
        const editables = document.querySelectorAll('.invoice-sheet .editable');
        editables.forEach(editable => {
            editable.textContent = '';
        });

        // Eliminar logotipo
        removeLogo();

        // Limpiar tabla
        itemsTbody.innerHTML = '';
        
        // Configurar fechas
        setDefaultDates();
        
        // Añadir una línea en blanco inicial
        addItemRow('', 1, 0);
        
        // Recalcular
        calculateInvoiceTotals();
    };

    btnClear.addEventListener('click', () => {
        if (confirm('¿Estás seguro de que quieres borrar todos los datos de la factura?')) {
            clearInvoice();
        }
    });

    // Cargar datos de ejemplo
    const loadDemoData = () => {
        // Limpiar logotipo previo en el demo
        removeLogo();

        // Datos del Emisor
        document.getElementById('issuer-name').textContent = 'reformax - Soluciones del Hogar S.L.';
        document.getElementById('issuer-nif').textContent = 'CIF: B-98765432';
        document.getElementById('issuer-address').textContent = 'Polígono Industrial Oeste, Parcela 14';
        document.getElementById('issuer-city').textContent = '30169 San Ginés, Murcia';
        document.getElementById('issuer-contact').textContent = 'Tel: +34 968 123 456 | administracion@reformax.es';

        // Datos del Cliente
        document.getElementById('client-name').textContent = 'Centro Cívico Cultural de Alcantarilla';
        document.getElementById('client-nif').textContent = 'NIF: P3000500A';
        document.getElementById('client-address').textContent = 'Plaza de la Constitución, s/n';
        document.getElementById('client-city').textContent = '30820 Alcantarilla, Murcia';

        // Concepto general
        document.getElementById('activity-concept').textContent = 'Trabajos de acondicionamiento de techos desmontables en la planta primera del edificio cultural, incluyendo retirada de planchas de escayola dañadas por humedad, saneamiento de estructura metálica suspendida e instalación de nuevas placas de fibra mineral acústica.';

        // Número de factura y fechas
        document.getElementById('invoice-number').textContent = 'FAC-2026-0158';
        
        const today = new Date();
        const formatDate = (date) => {
            const y = date.getFullYear();
            let m = date.getMonth() + 1;
            let d = date.getDate();
            return `${y}-${m < 10 ? '0' + m : m}-${d < 10 ? '0' + d : d}`;
        };
        invoiceDateInput.value = formatDate(today);
        
        const dueDate = new Date();
        dueDate.setDate(today.getDate() + 30); // 30 días vencimiento para ayuntamientos
        invoiceDueDateInput.value = formatDate(dueDate);

        // Notas de pago
        document.getElementById('payment-notes').innerHTML = `Transferencia bancaria a la cuenta:<br><strong>IBAN:</strong> ES44 3000 0012 3400 9876 5432<br><strong>Concepto:</strong> Pago Factura FAC-2026-0158`;

        // Limpiar tabla anterior
        itemsTbody.innerHTML = '';

        // Añadir materiales / servicios de ejemplo
        addItemRow('Mano de obra - Instalación de techos desmontables y remates (Horas)', 24, 28.50);
        addItemRow('Placas de fibra mineral acústica (60x60 cm) - Caja de 16 uds.', 8, 42.90);
        addItemRow('Perfilería de acero galvanizado lacado blanco (T24 3.6m)', 15, 6.20);
        addItemRow('Retirada de escombros y tasas de vertedero autorizado', 1, 120.00);

        // Seleccionar IVA 21% por defecto
        document.querySelector('input[name="iva-rate"][value="21"]').checked = true;

        // Calcular totales
        calculateInvoiceTotals();
    };

    btnLoadDemo.addEventListener('click', loadDemoData);

    // Guardar borrador en LocalStorage
    const saveDraft = () => {
        const draft = {
            logoDataUrl: logoImagePreview.classList.contains('hidden') ? '' : logoImagePreview.src,
            issuer: {
                name: document.getElementById('issuer-name').textContent,
                nif: document.getElementById('issuer-nif').textContent,
                address: document.getElementById('issuer-address').textContent,
                city: document.getElementById('issuer-city').textContent,
                contact: document.getElementById('issuer-contact').textContent,
            },
            client: {
                name: document.getElementById('client-name').textContent,
                nif: document.getElementById('client-nif').textContent,
                address: document.getElementById('client-address').textContent,
                city: document.getElementById('client-city').textContent,
            },
            meta: {
                number: document.getElementById('invoice-number').textContent,
                date: invoiceDateInput.value,
                dueDate: invoiceDueDateInput.value,
            },
            concept: document.getElementById('activity-concept').textContent,
            notes: document.getElementById('payment-notes').innerHTML,
            ivaRate: getSelectedIvaRate(),
            items: []
        };

        // Guardar items de la tabla
        const rows = itemsTbody.querySelectorAll('.item-row');
        rows.forEach(row => {
            draft.items.push({
                desc: row.querySelector('.input-desc').value,
                qty: parseFloat(row.querySelector('.input-qty').value) || 0,
                price: parseFloat(row.querySelector('.input-price').value) || 0
            });
        });

        localStorage.setItem('factura_draft', JSON.stringify(draft));
        
        // Feedback visual temporal
        const originalText = btnSave.innerHTML;
        btnSave.innerHTML = `
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
            </svg>
            ¡Guardado!
        `;
        btnSave.style.backgroundColor = '#dcfce7';
        btnSave.style.color = '#15803d';
        
        setTimeout(() => {
            btnSave.innerHTML = originalText;
            btnSave.style.backgroundColor = '';
            btnSave.style.color = '';
        }, 2000);
    };

    btnSave.addEventListener('click', saveDraft);

    // Cargar borrador de LocalStorage si existe
    const loadDraft = () => {
        const rawDraft = localStorage.getItem('factura_draft');
        if (!rawDraft) return false;

        try {
            const draft = JSON.parse(rawDraft);
            
            // Cargar logotipo de imagen
            if (draft.logoDataUrl && draft.logoDataUrl.startsWith('data:')) {
                setLogoImage(draft.logoDataUrl);
            } else {
                removeLogo();
            }
            
            // Cargar datos emisor
            if (draft.issuer) {
                document.getElementById('issuer-name').textContent = draft.issuer.name || '';
                document.getElementById('issuer-nif').textContent = draft.issuer.nif || '';
                document.getElementById('issuer-address').textContent = draft.issuer.address || '';
                document.getElementById('issuer-city').textContent = draft.issuer.city || '';
                document.getElementById('issuer-contact').textContent = draft.issuer.contact || '';
            }

            // Cargar datos cliente
            if (draft.client) {
                document.getElementById('client-name').textContent = draft.client.name || '';
                document.getElementById('client-nif').textContent = draft.client.nif || '';
                document.getElementById('client-address').textContent = draft.client.address || '';
                document.getElementById('client-city').textContent = draft.client.city || '';
            }

            // Cargar meta datos
            if (draft.meta) {
                document.getElementById('invoice-number').textContent = draft.meta.number || '';
                invoiceDateInput.value = draft.meta.date || '';
                invoiceDueDateInput.value = draft.meta.dueDate || '';
            }

            // Cargar concepto y notas
            document.getElementById('activity-concept').textContent = draft.concept || '';
            document.getElementById('payment-notes').innerHTML = draft.notes || '';

            // Cargar IVA
            if (draft.ivaRate !== undefined) {
                const radio = document.querySelector(`input[name="iva-rate"][value="${draft.ivaRate}"]`);
                if (radio) radio.checked = true;
            }

            // Cargar items
            itemsTbody.innerHTML = '';
            if (draft.items && draft.items.length > 0) {
                draft.items.forEach(item => {
                    addItemRow(item.desc, item.qty, item.price);
                });
            } else {
                addItemRow('', 1, 0);
            }

            calculateInvoiceTotals();
            return true;
        } catch (e) {
            console.error('Error cargando el borrador:', e);
            return false;
        }
    };

    // Imprimir factura
    btnPrint.addEventListener('click', () => {
        window.print();
    });

    // Inicializar el estado de la aplicación
    const initApp = () => {
        // Intentar cargar borrador
        const loaded = loadDraft();
        
        // Si no hay borrador, cargar ejemplo básico por defecto
        if (!loaded) {
            setDefaultDates();
            loadDemoData();
        }
    };

    initApp();
});
