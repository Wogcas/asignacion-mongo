import LibroService from './services/LibroService.js';
import { connectDB, closeDB } from './database/Connection.js';
import readline from 'readline-sync';

// Operaciones CRUD

async function handleCreateLibro() {
    console.log("\n----- CREAR NUEVO LIBRO -----");
    
    try {
        const titulo = readline.question("Ingrese el titulo del libro: ");
        const autor = readline.question("Ingrese el autor del libro: ");
        const isbn = readline.question("Ingrese el ISBN: ");
        
        console.log("\nGeneros disponibles:");
        console.log("1. Ficcion  2. No Ficcion  3. Ciencia Ficcion  4. Romance  5. Misterio");
        console.log("6. Biografia  7. Historia  8. Fantasia  9. Terror  10. Aventura  11. Otro");
        
        const generos = ['Ficcion', 'No Ficcion', 'Ciencia Ficcion', 'Romance', 'Misterio', 'Biografia', 'Historia', 'Fantasia', 'Terror', 'Aventura', 'Otro'];
        const generoIndex = parseInt(readline.question("Seleccione el genero (1-11): ")) - 1;
        const genero = generos[generoIndex] || 'Otro';
        
        const editorial = readline.question("Ingrese la editorial: ");
        const fechaPublicacion = new Date(readline.question("Ingrese la fecha de publicacion (YYYY-MM-DD): "));
        const numeroPaginas = parseInt(readline.question("Ingrese el numero de paginas: "));
        const precio = parseFloat(readline.question("Ingrese el precio: $"));
        const descripcion = readline.question("Ingrese una descripcion: ");
        const stock = parseInt(readline.question("Ingrese el stock inicial: ")) || 0;

        const libroData = {
            titulo,
            autor,
            isbn,
            genero,
            editorial,
            fechaPublicacion,
            numeroPaginas,
            precio,
            descripcion,
            stock,
            disponible: stock > 0
        };

        console.log("\n------ Datos Ingresados -------");
        console.log(`Titulo: ${titulo} | Autor: ${autor} | ISBN: ${isbn}`);
        console.log(`Genero: ${genero} | Editorial: ${editorial} | Paginas: ${numeroPaginas}`);
        console.log(`Precio: $${precio} | Stock: ${stock}`);
        console.log("-------------------------------");

        const save = readline.question("Desea guardar este libro en la base de datos? (s/n): ");

        if (save.toLowerCase() === 's') {
            const resultado = await LibroService.insert(libroData);
            console.log(`El libro "${resultado.titulo}" ha sido guardado con exito.`);
        } else {
            console.log("Se ha cancelado el guardado.");
        }
    } catch (error) {
        console.error(`Error: ${error.message}`);
    }
}

async function handleListLibros() {
    try {
        const libros = await LibroService.findAll();
        console.log("\n----- LIBROS GUARDADOS (READ) -----");
        if (libros.length === 0) {
            console.log("No hay libros registrados.");
            return;
        }
        
        libros.forEach((libro, index) => {
            console.log(`${index + 1}. [ID: ${libro._id}]`);
            console.log(`   Titulo: ${libro.titulo} | Autor: ${libro.autor}`);
            console.log(`   Genero: ${libro.genero} | ISBN: ${libro.isbn}`);
            console.log(`   Precio: $${libro.precio} | Stock: ${libro.stock} | Disponible: ${libro.disponible ? 'Si' : 'No'}`);
            console.log(`   Editorial: ${libro.editorial} | Paginas: ${libro.numeroPaginas}`);
            console.log("   ---");
        });
        console.log("----------------------------------");
    } catch (error) {
        console.error(`Error al listar libros: ${error.message}`);
    }
}

async function handleUpdateLibro() {
    const titulo = readline.question("Ingrese el titulo del libro a actualizar: ");
    
    try {
        const libros = await LibroService.findByTitle(titulo);
        if (libros.length === 0) {
            console.log(`No se encontro ningun libro con titulo "${titulo}"`);
            return;
        }

        let libro;
        if (libros.length > 1) {
            console.log("\nSe encontraron multiples libros:");
            libros.forEach((l, index) => {
                console.log(`${index + 1}. ${l.titulo} - ${l.autor} (${l.isbn})`);
            });
            const selection = parseInt(readline.question("Seleccione el libro (numero): ")) - 1;
            libro = libros[selection];
        } else {
            libro = libros[0];
        }

        if (!libro) {
            console.log("Seleccion invalida");
            return;
        }

        console.log(`\nDatos Actuales:`);
        console.log(`[ID: ${libro._id}] Titulo: ${libro.titulo} | Autor: ${libro.autor}`);
        console.log(`Genero: ${libro.genero} | Precio: $${libro.precio} | Stock: ${libro.stock}`);

        console.log("\nQue desea actualizar?");
        console.log("1. Precio  2. Stock  3. Disponibilidad  4. Descripcion");
        const opcion = readline.question("Seleccione una opcion (1-4): ");

        let updateData = {};
        
        switch(opcion) {
            case '1':
                const nuevoPrecio = parseFloat(readline.question("Ingrese el nuevo precio: $"));
                updateData.precio = nuevoPrecio;
                break;
            case '2':
                const nuevoStock = parseInt(readline.question("Ingrese el nuevo stock: "));
                updateData.stock = nuevoStock;
                updateData.disponible = nuevoStock > 0;
                break;
            case '3':
                const disponible = readline.question("Esta disponible? (s/n): ").toLowerCase() === 's';
                updateData.disponible = disponible;
                break;
            case '4':
                const nuevaDescripcion = readline.question("Ingrese la nueva descripcion: ");
                updateData.descripcion = nuevaDescripcion;
                break;
            default:
                console.log("Opcion invalida");
                return;
        }

        const resultado = await LibroService.update(libro._id, updateData);

        if (resultado) {
            console.log("El libro ha sido actualizado correctamente.");
        } else {
            console.log("No se pudo actualizar el libro");
        }
    } catch (error) {
        console.error("Error al actualizar: ", error.message);
    }
}

async function handleDeleteLibro() {
    const id = readline.question("Ingrese el ID del libro a eliminar: ");

    try {
        const resultado = await LibroService.delete(id);

        if (resultado) {
            console.log(`Se ha eliminado el libro "${resultado.titulo}" correctamente.`);
        } else {
            console.log("No se ha encontrado un libro con ese ID.");
        }
    } catch(error) {
        console.error("Error al eliminar. Asegurese que el ID exista.", error.message);
    }
}

async function handleSearchLibros() {
    console.log("\n----- BUSCAR LIBROS -----");
    console.log("1. Buscar por titulo");
    console.log("2. Buscar por autor");
    const opcion = readline.question("Seleccione una opcion (1-2): ");

    try {
        let libros = [];
        
        if (opcion === '1') {
            const titulo = readline.question("Ingrese el titulo a buscar: ");
            libros = await LibroService.findByTitle(titulo);
        } else if (opcion === '2') {
            const autor = readline.question("Ingrese el autor a buscar: ");
            libros = await LibroService.findByAuthor(autor);
        } else {
            console.log("Opcion invalida");
            return;
        }

        console.log(`\nSe encontraron ${libros.length} libro(s):`);
        if (libros.length > 0) {
            libros.forEach((libro, index) => {
                console.log(`${index + 1}. ${libro.titulo} - ${libro.autor} (${libro.genero})`);
                console.log(`   ISBN: ${libro.isbn} | Precio: $${libro.precio} | Stock: ${libro.stock}`);
            });
        }
    } catch (error) {
        console.error("Error en la busqueda:", error.message);
    }
}

async function mainMenu() {
    let ejecutando = true;
    
    while (ejecutando) {
        console.log("\n" + "=".repeat(30));
        console.log("     GESTION DE LIBROS     ");
        console.log("=".repeat(30));
        console.log("1. Crear nuevo libro (CREATE)");
        console.log("2. Listar todos los libros (READ)");
        console.log("3. Buscar libros (SEARCH)");
        console.log("4. Actualizar libro (UPDATE)");
        console.log("5. Eliminar libro (DELETE)");
        console.log("6. Salir");
        console.log("=".repeat(30));

        const opcion = readline.question("Seleccione una opcion: ");

        switch(opcion) {
            case '1': 
                await handleCreateLibro(); 
                break;
            case '2': 
                await handleListLibros(); 
                break;
            case '3': 
                await handleSearchLibros(); 
                break;
            case '4': 
                await handleUpdateLibro(); 
                break;
            case '5': 
                await handleDeleteLibro(); 
                break;
            case '6': 
                console.log("Saliendo del programa...");
                ejecutando = false;
                break;
            default: 
                console.log("Opcion invalida.");
        }
    }
}

async function startApp() {
    try {
        console.log("Iniciando aplicacion de gestion de libros...");
        await connectDB();
        await mainMenu();
    } catch (error) {
        console.log("Ocurrio un error fatal:", error.message);
    } finally {
        await closeDB();
    }
}

startApp();