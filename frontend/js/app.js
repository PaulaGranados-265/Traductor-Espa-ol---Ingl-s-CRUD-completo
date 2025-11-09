// Configuración de la API
const API_URL = 'http://localhost:3000/api/palabras';

// Cargar palabras al iniciar
document.addEventListener('DOMContentLoaded', () => {
    cargarPalabras();
});

// Función para traducir
async function traducir() {
    const palabra = document.getElementById('wordToTranslate').value.trim();
    const idioma = document.getElementById('direction').value;
    const resultDiv = document.getElementById('translationResult');

    if (!palabra) {
        mostrarMensaje('Por favor ingresa una palabra', 'error');
        return;
    }

    try {
        const response = await fetch(
            `${API_URL}/traducir?palabra=${encodeURIComponent(palabra)}&idioma=${idioma}`
        );
        
        const data = await response.json();

        if (!response.ok) {
            resultDiv.innerHTML = `<strong> No encontrado:</strong> ${data.error}`;
            if (data.sugerencia) {
                resultDiv.innerHTML += `<br><em>${data.sugerencia}</em>`;
            }
            resultDiv.classList.add('show');
            return;
        }

        resultDiv.innerHTML = `
            <strong>Traducción:</strong> ${data.traduccion}<br>
            ${data.categoria ? `<strong>Categoría:</strong> ${data.categoria}` : ''}
        `;
        resultDiv.classList.add('show');
    } catch (error) {
        resultDiv.innerHTML = `<strong> Error de conexión:</strong> ${error.message}`;
        resultDiv.classList.add('show');
    }
}

// Función para guardar palabra (crear o actualizar)
async function guardarPalabra(event) {
    event.preventDefault();

    const id = document.getElementById('wordId').value;
    const espanol = document.getElementById('espanol').value.trim();
    const ingles = document.getElementById('ingles').value.trim();
    const categoria = document.getElementById('categoria').value.trim();

    const data = { espanol, ingles, categoria: categoria || null };
    const btnText = document.getElementById('btnText');
    const originalText = btnText.textContent;
    btnText.textContent = 'Guardando...';

    try {
        let response;
        if (id) {
            response = await fetch(`${API_URL}/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
        } else {
            response = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
        }

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || 'Error al guardar');
        }

        mostrarMensaje(
            id ? 'Palabra actualizada exitosamente' : 'Palabra creada exitosamente', 
            'success'
        );
        
        document.getElementById('wordForm').reset();
        document.getElementById('wordId').value = '';
        btnText.textContent = 'Guardar';
        cargarPalabras();
    } catch (error) {
        mostrarMensaje('Error al guardar: ' + error.message, 'error');
        btnText.textContent = originalText;
    }
}

// Función para cargar todas las palabras
async function cargarPalabras() {
    const tbody = document.getElementById('wordsTable');
    const loading = document.getElementById('loadingTable');
    
    try {
        loading.style.display = 'block';
        const response = await fetch(API_URL);
        
        if (!response.ok) {
            throw new Error('Error al cargar palabras');
        }

        const result = await response.json();
        const palabras = result.data || result;

        tbody.innerHTML = '';

        if (palabras.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="5" style="text-align: center; padding: 30px; color: #999;">
                        No hay palabras registradas. ¡Agrega la primera!
                    </td>
                </tr>
            `;
        } else {
            palabras.forEach(palabra => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${palabra.id}</td>
                    <td>${palabra.espanol}</td>
                    <td>${palabra.ingles}</td>
                    <td>${palabra.categoria || '-'}</td>
                    <td class="action-buttons">
                        <button class="btn btn-small" onclick="editarPalabra(${palabra.id})">
                            Editar
                        </button>
                        <button class="btn btn-danger btn-small" onclick="eliminarPalabra(${palabra.id})">
                          Eliminar
                        </button>
                    </td>
                `;
                tbody.appendChild(tr);
            });
        }
    } catch (error) {
        mostrarMensaje('Error al cargar palabras: ' + error.message, 'error');
        tbody.innerHTML = `
            <tr>
                <td colspan="5" style="text-align: center; padding: 30px; color: #dc3545;">
                    Error al cargar las palabras. Verifica que el servidor esté corriendo.
                </td>
            </tr>
        `;
    } finally {
        loading.style.display = 'none';
    }
}

// Función para editar palabra
async function editarPalabra(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`);
        
        if (!response.ok) {
            throw new Error('Error al cargar palabra');
        }

        const result = await response.json();
        const palabra = result.data || result;

        document.getElementById('wordId').value = palabra.id;
        document.getElementById('espanol').value = palabra.espanol;
        document.getElementById('ingles').value = palabra.ingles;
        document.getElementById('categoria').value = palabra.categoria || '';
        document.getElementById('btnText').textContent = 'Actualizar';

        window.scrollTo({ top: 0, behavior: 'smooth' });
        document.getElementById('espanol').focus();
    } catch (error) {
        mostrarMensaje('Error al cargar palabra: ' + error.message, 'error');
    }
}

// Función para eliminar palabra
async function eliminarPalabra(id) {
    if (!confirm('¿Estás seguro de eliminar esta palabra?')) return;

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || 'Error al eliminar');
        }

        mostrarMensaje('Palabra eliminada exitosamente', 'success');
        cargarPalabras();
    } catch (error) {
        mostrarMensaje('Error al eliminar: ' + error.message, 'error');
    }
}

// Función para cancelar edición
function cancelarEdicion() {
    document.getElementById('wordForm').reset();
    document.getElementById('wordId').value = '';
    document.getElementById('btnText').textContent = 'Guardar';
}

// Función para mostrar mensajes
function mostrarMensaje(texto, tipo) {
    const messageDiv = document.getElementById('message');
    messageDiv.textContent = texto;
    messageDiv.className = `message ${tipo}`;
    
    setTimeout(() => {
        messageDiv.className = 'message';
    }, 4000);
}

// Permitir traducir con Enter
document.getElementById('wordToTranslate')?.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        traducir();
    }
});