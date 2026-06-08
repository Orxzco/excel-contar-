/* ==========================================================================
   ContaExcel Landing Page Scripts
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    
    // 1. Mobile Hamburger Menu Toggle
    const hamburgerBtn = document.getElementById('hamburgerBtn');
    const navMenu = document.getElementById('navMenu');
    const navLinks = document.querySelectorAll('.nav-link');

    if (hamburgerBtn && navMenu) {
        hamburgerBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = navMenu.classList.toggle('open');
            hamburgerBtn.classList.toggle('open');
            hamburgerBtn.setAttribute('aria-expanded', isOpen);
            
            // Prevent scrolling on body when menu is open
            document.body.style.overflow = isOpen ? 'hidden' : '';
        });

        // Close menu when clicking a nav link
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('open');
                hamburgerBtn.classList.remove('open');
                hamburgerBtn.setAttribute('aria-expanded', 'false');
                document.body.style.overflow = '';
            });
        });

        // Close menu when clicking outside of the menu
        document.addEventListener('click', (e) => {
            if (navMenu.classList.contains('open') && !navMenu.contains(e.target) && !hamburgerBtn.contains(e.target)) {
                navMenu.classList.remove('open');
                hamburgerBtn.classList.remove('open');
                hamburgerBtn.setAttribute('aria-expanded', 'false');
                document.body.style.overflow = '';
            }
        });
    }

    // 2. Sticky Header Scroll Effect
    const mainHeader = document.getElementById('mainHeader');
    
    const handleHeaderScroll = () => {
        if (window.scrollY > 50) {
            mainHeader.classList.add('scrolled');
        } else {
            mainHeader.classList.remove('scrolled');
        }
    };
    
    window.addEventListener('scroll', handleHeaderScroll);
    handleHeaderScroll(); // Run initially in case page is loaded scrolled down

    // 3. Scroll Reveal Animations (Intersection Observer)
    const revealElements = document.querySelectorAll('.reveal');

    if ('IntersectionObserver' in window) {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    // Stop observing once it's animated
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1, // Trigger when 10% of the element is visible
            rootMargin: '0px 0px -40px 0px' // Offset slightly to trigger earlier/later
        });

        revealElements.forEach(el => {
            revealObserver.observe(el);
        });
    } else {
        // Fallback for older browsers
        revealElements.forEach(el => {
            el.classList.add('active');
        });
    }

    // 4. Highlight Nav Links on Scroll
    const sections = document.querySelectorAll('section[id]');
    
    const handleActiveLinkHighlight = () => {
        let currentSectionId = '';
        const scrollPosition = window.scrollY + 160; // Offset for header height

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            
            if (scrollPosition >= sectionTop && scrollPosition < (sectionTop + sectionHeight)) {
                currentSectionId = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSectionId}`) {
                link.classList.add('active');
            }
        });
    };

    window.addEventListener('scroll', handleActiveLinkHighlight);
    handleActiveLinkHighlight(); // Initial trigger

    // 5. Contact Lead Form Submission (FormSubmit API + WhatsApp Integration)
    const leadForm = document.getElementById('leadForm');
    const formSuccessMessage = document.getElementById('formSuccessMessage');
    const formSubmitBtn = document.getElementById('formSubmitBtn');

    if (leadForm) {
        leadForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // Retrieve values
            const name = document.getElementById('userName').value.trim();
            const email = document.getElementById('userEmail').value.trim();
            const phone = document.getElementById('userPhone').value.trim();
            const product = document.getElementById('interestProduct').value;
            const fileInput = document.getElementById('bankStatement');
            const hasFile = fileInput && fileInput.files.length > 0;

            // Simple validation check
            if (!name || !email || !phone || !product) {
                alert('Por favor complete todos los campos obligatorios.');
                return;
            }

            // UI feedback state
            formSubmitBtn.disabled = true;
            formSubmitBtn.innerText = 'Enviando...';

            const finishSubmit = () => {
                // Hide the form smoothly
                leadForm.classList.add('hide');
                
                // Show success message
                formSuccessMessage.classList.remove('hide');
                
                // Reset form
                leadForm.reset();

                // Build WhatsApp message
                const prodName = product === 'sistema-contaexcel' ? 'SISTEMA CONTAEXCEL ($2,499 Anual)' :
                                 product === 'modulo-xml' ? 'Módulo Descarga XML Masivo ($999 Único)' :
                                 'Módulo de Nóminas Excel ($1,499 Anual)';
                
                const waText = encodeURIComponent(
                    `Hola Angel, me interesa adquirir el software contable ContaExcel.\n\n` +
                    `*Datos del Cliente:*\n` +
                    `• Nombre: ${name}\n` +
                    `• Correo: ${email}\n` +
                    `• Teléfono: ${phone}\n` +
                    `• Producto: ${prodName}\n` +
                    `• Estado de Cuenta PDF: ${hasFile ? 'Adjuntado en formulario' : 'No adjuntado'}\n\n` +
                    `Por favor, comunícate conmigo.`
                );
                
                const waUrl = `https://wa.me/525574891522?text=${waText}`;
                
                // Open WhatsApp Web/Mobile in new tab
                window.open(waUrl, '_blank');
            };

            // Post to FormSubmit for Email Notification to angel.orozcoibarra@gmail.com
            fetch('https://formsubmit.co/ajax/angel.orozcoibarra@gmail.com', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    _subject: `Nuevo Lead: ${name} - Interés en ${product}`,
                    Nombre: name,
                    Email: email,
                    Telefono: phone,
                    Producto: product,
                    Adjunto_Estado_Cuenta: hasFile ? 'Sí (PDF)' : 'No'
                })
            })
            .then(res => res.json())
            .then(data => {
                console.log('Lead registrado en FormSubmit:', data);
                finishSubmit();
            })
            .catch(err => {
                console.error('Error al enviar FormSubmit, redireccionando a WhatsApp directamente:', err);
                // Fallback in case of net blocker: proceed to WhatsApp redirect directly
                finishSubmit();
            });
        });
    }

    // 6. Interactive Accounting Simulator Logic
    const btnLoadXmls = document.getElementById('btnLoadXmls');
    const btnConciliate = document.getElementById('btnConciliate');
    const btnExportExcel = document.getElementById('btnExportExcel');
    const simTable = document.getElementById('simTable');
    const simStatusText = document.getElementById('simStatusText');
    const simStepTitle = document.getElementById('simStepTitle');
    const simProgressWrapper = document.getElementById('simProgressWrapper');
    const simProgressBar = document.getElementById('simProgressBar');

    // Mock Invoices list
    const mockInvoices = [
        { date: '2026-06-01', uuid: 'CFDI-98234-A19C', rfc: 'GIM1203049F2', concept: 'Compra de materia prima', total: '15,400.00', status: 'Vigente', bank: '1102-001 (Bancomer)' },
        { date: '2026-06-02', uuid: 'CFDI-01923-D38E', rfc: 'TEL8410291D9', concept: 'Servicio de telefonía e internet', total: '2,200.00', status: 'Vigente', bank: '1102-001 (Bancomer)' },
        { date: '2026-06-03', uuid: 'CFDI-33124-E82A', rfc: 'CFE370814JC2', concept: 'Consumo de energía eléctrica', total: '3,500.00', status: 'Vigente', bank: '1102-001 (Bancomer)' },
        { date: '2026-06-04', uuid: 'CFDI-77491-G82C', rfc: 'PRO930101FA4', concept: 'Consumibles de oficina', total: '1,300.00', status: 'Vigente', bank: '1102-002 (Santander)' },
        { date: '2026-06-05', uuid: 'CFDI-55829-K11D', rfc: 'ASO8812039K2', concept: 'Honorarios consultoría mensual', total: '20,000.00', status: 'Vigente', bank: '1102-001 (Bancomer)' }
    ];

    if (btnLoadXmls && simTable) {
        const tbody = simTable.querySelector('tbody');

        // Step 1: Load XMLs
        btnLoadXmls.addEventListener('click', () => {
            btnLoadXmls.disabled = true;
            btnLoadXmls.classList.add('disabled');
            simStatusText.innerText = 'Cargando comprobantes XML descargados del SAT...';
            
            // Clear placeholder row
            tbody.innerHTML = '';

            // Sequentially load rows to simulate accounting processing
            mockInvoices.forEach((inv, index) => {
                setTimeout(() => {
                    const tr = document.createElement('tr');
                    tr.className = 'row-loaded';
                    tr.innerHTML = `
                        <td>${inv.date}</td>
                        <td style="font-family: monospace;">${inv.uuid}</td>
                        <td>${inv.rfc}</td>
                        <td>${inv.concept}</td>
                        <td style="text-align: right; font-weight: 600;">$${inv.total}</td>
                        <td><span style="background-color: #d1fae5; color: #065f46; padding: 2px 6px; border-radius: 4px; font-weight: 500;">${inv.status}</span></td>
                        <td class="col-concil" style="color: #94a3b8; font-style: italic;">Pendiente</td>
                    `;
                    tbody.appendChild(tr);

                    // Once the last row loads
                    if (index === mockInvoices.length - 1) {
                        setTimeout(() => {
                            btnConciliate.removeAttribute('disabled');
                            btnConciliate.classList.remove('disabled');
                            simStepTitle.innerText = 'Paso 2: Concilia movimientos bancarios';
                            simStatusText.innerText = 'XMLs importados correctamente. Paso 2: Presiona "Conciliar Bancos" para cruzar automáticamente las facturas con los estados de cuenta.';
                        }, 500);
                    }
                }, index * 300);
            });
        });

        // Step 2: Conciliation
        btnConciliate.addEventListener('click', () => {
            btnConciliate.disabled = true;
            btnConciliate.classList.add('disabled');
            simProgressWrapper.classList.remove('hide');
            
            let progress = 0;
            const progressTexts = [
                'Conectando al Webservice SAT...',
                'Analizando estados de cuenta bancarios PDF...',
                'Buscando coincidencias por Importe y RFC...',
                'Generando sugerencias de pólizas contables...',
                '¡Listo para exportar!'
            ];

            const interval = setInterval(() => {
                progress += 5;
                simProgressBar.style.width = `${progress}%`;
                
                // Update text based on progress stage
                const textIndex = Math.floor(progress / 21);
                simStatusText.innerText = progressTexts[textIndex] || 'Procesando...';

                if (progress >= 100) {
                    clearInterval(interval);
                    
                    // Update table rows to Conciliated state
                    const rows = tbody.querySelectorAll('tr');
                    rows.forEach((row, rIndex) => {
                        setTimeout(() => {
                            row.classList.add('row-conciliated');
                            const colConcil = row.querySelector('.col-concil');
                            if (colConcil) {
                                colConcil.innerHTML = `<span style="color: #059669; font-weight: bold;">Conciliado (${mockInvoices[rIndex].bank}) ✅</span>`;
                            }
                            
                            // On last row updated
                            if (rIndex === rows.length - 1) {
                                setTimeout(() => {
                                    btnExportExcel.classList.remove('disabled');
                                    btnExportExcel.style.pointerEvents = 'auto';
                                    simStepTitle.innerText = 'Paso 3: Exportar reporte contable';
                                    simStatusText.innerText = '¡Conciliación finalizada al 100% de manera exitosa! Paso 3: Presiona "Exportar Plantilla (.csv)" para descargar el reporte contable listo.';
                                }, 400);
                            }
                        }, rIndex * 150);
                    });
                }
            }, 80);
        });

        // Step 3: Export feedback
        btnExportExcel.addEventListener('click', () => {
            alert('¡Descarga de demostración iniciada! Abre el archivo en Excel para revisar las pólizas generadas.');
        });
    }
});
