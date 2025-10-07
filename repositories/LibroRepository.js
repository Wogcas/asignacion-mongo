import { Libro } from '../models/Libro.js';

class LibroRepository {
    
    // Crear un nuevo libro
    async create(libroData) {
        try {
            const libro = new Libro(libroData);
            return await libro.save();
        } catch (error) {
            throw new Error(`Error al crear libro: ${error.message}`);
        }
    }

    // Obtener todos los libros con filtros opcionales
    async findAll(filters = {}, options = {}) {
        try {
            const { page = 1, limit = 10, sort = { createdAt: -1 } } = options;
            const skip = (page - 1) * limit;

            const query = Libro.find(filters)
                .sort(sort)
                .skip(skip)
                .limit(limit);

            const libros = await query.exec();
            const total = await Libro.countDocuments(filters);

            return {
                libros,
                pagination: {
                    page,
                    limit,
                    total,
                    pages: Math.ceil(total / limit)
                }
            };
        } catch (error) {
            throw new Error(`Error al obtener libros: ${error.message}`);
        }
    }

    // Obtener un libro por ID
    async findById(id) {
        try {
            const libro = await Libro.findById(id);
            if (!libro) {
                throw new Error('Libro no encontrado');
            }
            return libro;
        } catch (error) {
            throw new Error(`Error al obtener libro: ${error.message}`);
        }
    }

    // Obtener un libro por ISBN
    async findByISBN(isbn) {
        try {
            return await Libro.findOne({ isbn });
        } catch (error) {
            throw new Error(`Error al buscar libro por ISBN: ${error.message}`);
        }
    }

    // Buscar libros por título (búsqueda parcial)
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

    // Buscar libros por género
    async findByGenre(genero) {
        try {
            return await Libro.find({ genero });
        } catch (error) {
            throw new Error(`Error al buscar libros por género: ${error.message}`);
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
            if (!libro) {
                throw new Error('Libro no encontrado');
            }
            return libro;
        } catch (error) {
            throw new Error(`Error al actualizar libro: ${error.message}`);
        }
    }

    // Eliminar un libro
    async delete(id) {
        try {
            const libro = await Libro.findByIdAndDelete(id);
            if (!libro) {
                throw new Error('Libro no encontrado');
            }
            return libro;
        } catch (error) {
            throw new Error(`Error al eliminar libro: ${error.message}`);
        }
    }

    // Actualizar stock de un libro
    async updateStock(id, cantidad) {
        try {
            const libro = await Libro.findByIdAndUpdate(
                id,
                { $inc: { stock: cantidad } },
                { new: true, runValidators: true }
            );
            if (!libro) {
                throw new Error('Libro no encontrado');
            }
            return libro;
        } catch (error) {
            throw new Error(`Error al actualizar stock: ${error.message}`);
        }
    }

    // Obtener libros disponibles
    async findAvailable() {
        try {
            return await Libro.find({ 
                disponible: true, 
                stock: { $gt: 0 } 
            });
        } catch (error) {
            throw new Error(`Error al obtener libros disponibles: ${error.message}`);
        }
    }

    // Verificar si existe un libro por ISBN
    async existsByISBN(isbn) {
        try {
            const count = await Libro.countDocuments({ isbn });
            return count > 0;
        } catch (error) {
            throw new Error(`Error al verificar ISBN: ${error.message}`);
        }
    }
}

export default new LibroRepository();