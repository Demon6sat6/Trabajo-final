let productos = [];

document.addEventListener('DOMContentLoaded', async function() {
    await cargarProductos();
    configurarEventos();
});

async function cargarProductos() {
    try {
        console.log('Cargando productos desde API...');
        const response = await fetch('/api/productos');
        console.log('Respuesta status:', response.status);
        if (!response.ok) throw new Error('Error cargando productos');
        productos = await response.json();
        console.log('Productos recibidos:', productos);
        mostrarProductos();
    } catch (error) {
        console.error('Error en cargarProductos:', error);
        mostrarNotificacion('Error al cargar productos', 'error');
    }
}

function configurarEventos() {
    document.getElementById('btnAgregar').addEventListener('click', agregarProducto);
    document.getElementById('btnVender').addEventListener('click', registrarVenta);

    document.getElementById('nombre').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') document.getElementById('precio').focus();
    });

    document.getElementById('precio').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') document.getElementById('stock').focus();
    });

    document.getElementById('stock').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') document.getElementById('minimo').focus();
    });

    document.getElementById('minimo').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') agregarProducto();
    });

    document.getElementById('productoVenta').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') document.getElementById('cantidadVenta').focus();
    });

    document.getElementById('cantidadVenta').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') registrarVenta();
    });
}

async function agregarProducto() {
    let nombre = document.getElementById("nombre").value.trim();
    let precio = Number(document.getElementById("precio").value);
    let stock = Number(document.getElementById("stock").value);
    let minimo = Number(document.getElementById("minimo").value);

    if (nombre === "") {
        mostrarNotificacion("El nombre del producto es obligatorio", "error");
        return;
    }

    if (precio <= 0 || isNaN(precio)) {
        mostrarNotificacion("El precio debe ser mayor a 0", "error");
        return;
    }

    if (stock < 0 || isNaN(stock)) {
        mostrarNotificacion("El stock no puede ser negativo", "error");
        return;
    }

    if (minimo < 0 || isNaN(minimo)) {
        mostrarNotificacion("El stock mínimo no puede ser negativo", "error");
        return;
    }

    try {
        const response = await fetch('/api/productos', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nombre, precio, stock, minimo })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Error al agregar producto');
        }

        await cargarProductos();
        limpiarCamposRegistro();
        mostrarNotificacion("Producto registrado correctamente", "exito");
    } catch (error) {
        mostrarNotificacion(error.message, "error");
    }
}

function mostrarProductos() {
    console.log('Mostrando', productos.length, 'productos en tabla');
    let tabla = document.getElementById("tablaProductos");
    tabla.innerHTML = "";

    productos.sort(function(a, b) {
        return a.nombre.localeCompare(b.nombre);
    }).forEach(function(producto) {
        let alerta = "";

        if (producto.stock <= producto.minimo) {
            alerta = "<span class='alerta'>Bajo stock</span>";
        }

        tabla.innerHTML += `
            <tr>
                <td>${producto.nombre}</td>
                <td>S/ ${Number(producto.precio).toFixed(2)}</td>
                <td>${producto.stock}</td>
                <td>${alerta}</td>
            </tr>
        `;
    });
}

async function registrarVenta() {
    let nombreVenta = document.getElementById("productoVenta").value.trim();
    let cantidadVenta = Number(document.getElementById("cantidadVenta").value);

    if (nombreVenta === "") {
        mostrarNotificacion("Ingresa el nombre del producto", "error");
        return;
    }

    if (cantidadVenta <= 0 || isNaN(cantidadVenta)) {
        mostrarNotificacion("La cantidad debe ser mayor a 0", "error");
        return;
    }

    const producto = productos.find(function(item) {
        return item.nombre.toLowerCase() === nombreVenta.toLowerCase();
    });

    if (!producto) {
        mostrarNotificacion("Producto no encontrado en el inventario", "error");
        return;
    }

    if (cantidadVenta > producto.stock) {
        mostrarNotificacion("Stock insuficiente. Disponible: " + producto.stock, "advertencia");
        return;
    }

    try {
        const response = await fetch(`/api/productos/${producto.id}/stock`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ cantidad: cantidadVenta })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Error al registrar venta');
        }

        let total = Number(producto.precio) * cantidadVenta;
        await cargarProductos();
        limpiarCamposVenta();

        mostrarNotificacion("Venta registrada. Total: S/ " + total.toFixed(2), "exito");
    } catch (error) {
        mostrarNotificacion(error.message, "error");
    }
}

function limpiarCamposRegistro() {
    document.getElementById("nombre").value = "";
    document.getElementById("precio").value = "";
    document.getElementById("stock").value = "";
    document.getElementById("minimo").value = "";
    document.getElementById("nombre").focus();
}

function limpiarCamposVenta() {
    document.getElementById("productoVenta").value = "";
    document.getElementById("cantidadVenta").value = "";
    document.getElementById("productoVenta").focus();
}

function mostrarNotificacion(mensaje, tipo) {
    let notificacion = document.getElementById("notificacion");
    notificacion.textContent = mensaje;
    notificacion.className = "notificacion " + tipo + " mostrar";

    setTimeout(function() {
        notificacion.classList.remove("mostrar");
    }, 3000);
}