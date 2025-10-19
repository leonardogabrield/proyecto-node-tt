const API_BASE_URL = 'https://fakestoreapi.com';


// Función genérica para peticiones HTTP

async function fetchAPI(endpoint, options = {}) {
    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
        if (!response.ok) throw new Error(`Error HTTP: ${response.status} - ${response.statusText}`);
        return await response.json();
    } catch (error) {
        console.error('Error en la petición:', error.message);
        throw error;
    }
}


// Operaciones CRUD

async function getAllProducts() {
    console.log('Consultando todos los productos...\n');
    const products = await fetchAPI('/products');
    products.forEach((prod, index) =>
        console.log(`${index + 1}. [${prod.category}] ${prod.title} - $${prod.price}`)
    );
}

async function getProductById(id) {
    console.log(`Consultando producto x ID: ${id}...\n`);
    const product = await fetchAPI(`/products/${id}`);
    console.log(`${product.title} - $${product.price}\n${product.category}\n${product.description}`);
}

async function createProduct(productData) {
    console.log('Creando nuevo producto...\n');
    const result = await fetchAPI('/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productData)
    });
    console.log('Producto creado exitosamente:\n');
    console.log(JSON.stringify(result, null, 2));
}

async function updateProduct(id, productData) {
    console.log(`Actualizando producto con ID ${id}...\n`);
    const result = await fetchAPI(`/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productData)
    });
    console.log('Producto actualizado:\n');
    console.log(JSON.stringify(result, null, 2));
}

async function deleteProduct(id) {
    console.log(`Eliminando producto con ID: ${id}...\n`);
    const result = await fetchAPI(`/products/${id}`, { method: 'DELETE' });
    console.log('Producto eliminado:\n');
    console.log(JSON.stringify(result, null, 2));
}


// Procesar comandos

async function processCommand() {
    const [, , method, resource, ...args] = process.argv;
    if (!method || !resource) {
        showHelp();
        return;
    }

    const methodUpper = method.toUpperCase();
    const [resourceType, ...resourceParts] = resource.split('/');

    try {
        if (methodUpper === 'GET') {
            if (resourceType === 'products') {
                if (resourceParts.length === 0) return getAllProducts();
                return getProductById(resourceParts[0]);
            }
        }

        if (methodUpper === 'POST' && resourceType === 'products') {

            if (args.length >= 3) {
                const [title, price, category] = args;
                const productData = { title, price: Number(price), category };
                return createProduct(productData);
            }

            console.log('Error, chequear argumentos ingresados:');
            console.log('npm run start POST products <title> <price> <category>');

            return;
        }

        if (methodUpper === 'PUT' && resourceType === 'products' && resourceParts[0]) {
            const id = resourceParts[0];
            const [price] = args;
            if (!price) {
                console.log('Error, se debe indicar un nuevo precio');
                return;
            }
            return updateProduct(id, { price: Number(price) });
        }

        if (methodUpper === 'DELETE' && resourceType === 'products' && resourceParts[0]) {
            return deleteProduct(resourceParts[0]);
        }

        console.log('Error, Comando no reconocido');
        showHelp();

    } catch (error) {
        console.error('Error al procesar el comando:', error.message);
        process.exit(1);
    }
}

processCommand();