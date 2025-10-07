import mongoose from 'mongoose';

const LibroSchema = new mongoose.Schema({
    titulo: {
        type: String,
        required: true,
        trim: true
    },
    autor: {
        type: String,
        required: true,
        trim: true
    },
    isbn: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    genero: {
        type: String,
        required: true,
        enum: ['Ficción', 'No Ficción', 'Ciencia Ficción', 'Romance', 'Misterio', 'Biografía', 'Historia', 'Fantasía', 'Terror', 'Aventura', 'Otro']
    },
    editorial: {
        type: String,
        required: true,
        trim: true
    },
    fechaPublicacion: {
        type: Date,
        required: true
    },
    numeroPaginas: {
        type: Number,
        required: true,
        min: 1
    },
    precio: {
        type: Number,
        required: true,
        min: 0
    },
    descripcion: {
        type: String,
        required: true,
        maxlength: 1000
    },
    disponible: {
        type: Boolean,
        default: true
    },
    stock: {
        type: Number,
        default: 0,
        min: 0
    }
}, { timestamps: true });

export const Libro = mongoose.model('Libro', LibroSchema);
