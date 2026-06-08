const fs = require('fs');
const path = require('path');

const entities = [
    { name: 'plan', table: 'Membership_Plan', id: 'plan_id' },
    { name: 'branch', table: 'Branch', id: 'branch_id' },
    { name: 'member', table: 'Member', id: 'member_id' },
    { name: 'trainer', table: 'Trainer', id: 'trainer_id' },
    { name: 'equipment', table: 'Equipment', id: 'equipment_id' },
    { name: 'locker', table: 'Locker', id: 'locker_id' },
    { name: 'payment', table: 'Payment', id: 'payment_id' },
    { name: 'invoice', table: 'Invoice', id: 'invoice_id' },
    { name: 'workout', table: 'Workout_Plan', id: 'workout_id' },
    { name: 'diet', table: 'Diet_Plan', id: 'diet_id' },
    { name: 'class', table: 'Class', id: 'class_id' },
    { name: 'schedule', table: 'Class_Schedule', id: 'schedule_id' },
    { name: 'booking', table: 'Booking', id: 'booking_id' },
    { name: 'attendance', table: 'Attendance', id: 'attendance_id' },
    { name: 'feedback', table: 'Feedback', id: 'feedback_id' }
];

const controllersDir = path.join(__dirname, 'controllers');
const routesDir = path.join(__dirname, 'routes');

if (!fs.existsSync(controllersDir)) fs.mkdirSync(controllersDir);
if (!fs.existsSync(routesDir)) fs.mkdirSync(routesDir);

let serverImports = '';
let serverUses = '';

entities.forEach(entity => {
    // Generate Controller
    const controllerCode = `const pool = require('../config/db');

// Get all records
exports.getAll = async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM ${entity.table} ORDER BY ${entity.id} ASC');
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Get single record
exports.getById = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query('SELECT * FROM ${entity.table} WHERE ${entity.id} = $1', [id]);
        if (result.rows.length === 0) return res.status(404).json({ message: 'Record not found' });
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Create record
exports.create = async (req, res) => {
    try {
        const keys = Object.keys(req.body);
        const values = Object.values(req.body);
        const placeholders = keys.map((_, i) => \`$\${i + 1}\`).join(', ');
        
        const query = \`INSERT INTO ${entity.table} (\${keys.join(', ')}) VALUES (\${placeholders}) RETURNING *\`;
        const result = await pool.query(query, values);
        
        res.status(201).json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Update record
exports.update = async (req, res) => {
    try {
        const { id } = req.params;
        const keys = Object.keys(req.body);
        const values = Object.values(req.body);
        
        const setClause = keys.map((k, i) => \`\${k} = $\${i + 1}\`).join(', ');
        const query = \`UPDATE ${entity.table} SET \${setClause} WHERE ${entity.id} = $\${keys.length + 1} RETURNING *\`;
        
        const result = await pool.query(query, [...values, id]);
        if (result.rows.length === 0) return res.status(404).json({ message: 'Record not found' });
        
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Delete record
exports.delete = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query('DELETE FROM ${entity.table} WHERE ${entity.id} = $1 RETURNING *', [id]);
        if (result.rows.length === 0) return res.status(404).json({ message: 'Record not found' });
        
        res.json({ message: 'Record deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
`;
    fs.writeFileSync(path.join(controllersDir, entity.name + 'Controller.js'), controllerCode);

    // Generate Route
    const routeCode = `const express = require('express');
const router = express.Router();
const controller = require('../controllers/${entity.name}Controller');

router.get('/', controller.getAll);
router.get('/:id', controller.getById);
router.post('/', controller.create);
router.put('/:id', controller.update);
router.delete('/:id', controller.delete);

module.exports = router;
`;
    fs.writeFileSync(path.join(routesDir, entity.name + 'Routes.js'), routeCode);

    serverImports += `const ${entity.name}Routes = require('./routes/${entity.name}Routes');\n`;
    serverUses += `app.use('/api/${entity.name}s', ${entity.name}Routes);\n`;
});

console.log("Controllers and Routes generated successfully.");
console.log("-------------------");
console.log("Add this to server.js imports:\n" + serverImports);
console.log("Add this to server.js middleware:\n" + serverUses);
