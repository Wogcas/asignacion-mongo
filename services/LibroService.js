import { Libro } from '../models/Libro.js';

class LibroService {

    // Crear un nuevo libro
    async insert(libroData) {
        try {
            // Validar que no exista un libro con el mismo ISBN
            const existingLibro = await Libro.findOne({ isbn: libroData.isbn });
            if (existingLibro) {
                throw new Error('Ya existe un libro con este ISBN');
            }

            // Validar datos obligatorios
            this.validateLibroData(libroData);

            // Crear el libro
            const libro = new Libro(libroData);
            return await libro.save();
        } catch (error) {
            throw new Error(`Error al crear libro: ${error.message}`);
        }
    }

    // Obtener todos los libros
    async findAll() {
        try {
            return await Libro.find({}).sort({ createdAt: -1 });
        } catch (error) {
            throw new Error(`Error al obtener libros: ${error.message}`);
        }
    }

    // Obtener un libro por ID
    async findById(id) {
        try {
            const libro = await Libro.findById(id);
            if (!libro) {
                return null;
            }
            return libro;
        } catch (error) {
            throw new Error(`Error al obtener libro: ${error.message}`);
        }
    }

    // Buscar libros por título
    async findByTitle(titulo) {
        try {
            return await Libro.find({ 
                titulo: { $regex: titulo, $options: 'i' } 
            });
        } catch (error) {
            throw new Error(`Error al buscar libros por título: ${error.message}`);
        }
    }

    // Buscar libros por autor
    async findByAuthor(autor) {
        try {
            return await Libro.find({ 
                autor: { $regex: autor, $options: 'i' } 
            });
        } catch (error) {
            throw new Error(`Error al buscar libros por autor: ${error.message}`);
        }
    }

    // Actualizar un libro
    async update(id, updateData) {
        try {
            const libro = await Libro.findByIdAndUpdate(
                id, 
                updateData, 
                { new: true, runValidators: true }
            );
            return libro; // Retorna null si no encuentra el libro
        } catch (error) {
            throw new Error(`Error al actualizar libro: ${error.message}`);
        }
    }

    // Eliminar un libro
    async delete(id) {
        try {
            const libro = await Libro.findByIdAndDelete(id);
            return libro; // Retorna null si no encuentra el libro
        } catch (error) {
            throw new Error(`Error al eliminar libro: ${error.message}`);
        }
    }

    // Validaciones privadas
    validateLibroData(libroData) {
        const requiredFields = ['titulo', 'autor', 'isbn', 'genero', 'editorial', 'fechaPublicacion', 'numeroPaginas', 'precio', 'descripcion'];
        
        for (const field of requiredFields) {
            if (!libroData[field]) {
                throw new Error(`El campo ${field} es obligatorio`);
            }
        }

        if (libroData.numeroPaginas <= 0) {
            throw new Error('El número de páginas debe ser mayor a 0');
        }

        if (libroData.precio < 0) {
            throw new Error('El precio no puede ser negativo');
        }

        if (libroData.stock && libroData.stock < 0) {
            throw new Error('El stock no puede ser negativo');
        }
    }
}

export default new LibroService();