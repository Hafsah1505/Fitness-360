const express = require("express");
const cors = require("cors");
const path = require("path");
const pool = require("./config/db");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const planRoutes = require('./routes/planRoutes');
const branchRoutes = require('./routes/branchRoutes');
const memberRoutes = require('./routes/memberRoutes');
const trainerRoutes = require('./routes/trainerRoutes');
const equipmentRoutes = require('./routes/equipmentRoutes');
const lockerRoutes = require('./routes/lockerRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const invoiceRoutes = require('./routes/invoiceRoutes');
const workoutRoutes = require('./routes/workoutRoutes');
const dietRoutes = require('./routes/dietRoutes');
const classRoutes = require('./routes/classRoutes');
const scheduleRoutes = require('./routes/scheduleRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');
const feedbackRoutes = require('./routes/feedbackRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../public")));

app.use('/api/plans', planRoutes);
app.use('/api/branches', branchRoutes);
app.use('/api/members', memberRoutes);
app.use('/api/trainers', trainerRoutes);
app.use('/api/equipment', equipmentRoutes);
app.use('/api/lockers', lockerRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/workouts', workoutRoutes);
app.use('/api/diets', dietRoutes);
app.use('/api/classes', classRoutes);
app.use('/api/schedules', scheduleRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/feedback', feedbackRoutes);

app.get("/api/db-test", async (req, res) => {
    try {
        const result = await pool.query("SELECT branch_name, location FROM Branch LIMIT 1;");
        res.json({ message: "Successfully connected to Neon Cloud DB!", testData: result.rows[0] });
    } catch (err) {
        res.status(500).json({ error: "Database connection failed", details: err.message });
    }
});

app.listen(PORT, () => {
    console.log("Server operating live on port 5000");
});
