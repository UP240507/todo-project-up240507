require('dotenv').config();
const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Conexión a la base de datos usando tu .env
const db = mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'todo_app'
});

db.connect((err) => {
    if (err) {
        console.error('Error conectando a MySQL:', err);
        return;
    }
    console.log('✅ Conectado a la base de datos MySQL');
});

// Ruta para obtener todas las tareas (GET)
app.get('/tasks', (req, res) => {
    db.query('SELECT * FROM tasks', (err, results) => {
        if (err) return res.status(500).json(err);
        res.json(results);
    });
});

// Ruta para crear una tarea (POST)
app.post('/tasks', (req, res) => {
    const { title, description } = req.body;
    const query = 'INSERT INTO tasks (title, description) VALUES (?, ?)';
    db.query(query, [title, description], (err, result) => {
        if (err) return res.status(500).json(err);
        res.json({ id: result.insertId, title, description, completed: 0 });
    });
});


    app.put('/tasks/:id', (req, res) => {
    const { id } = req.params;
    const { title, description, completed } = req.body;
    
    // El query para actualizar en MySQL
    const query = 'UPDATE tasks SET title = ?, description = ?, completed = ? WHERE id = ?';
    
    db.query(query, [title, description, completed, id], (err, result) => {
        if (err) {
            console.error("Error al actualizar:", err);
            return res.status(500).json(err);
        }
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Tarea no encontrada" });
        }
        
        res.json({ message: "Tarea actualizada con éxito" });
    });
});

app.delete('/tasks/:id', (req, res) => {
    const { id } = req.params;
    db.query('DELETE FROM tasks WHERE id = ?', [id], (err, result) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "Tarea eliminada" });
    });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});