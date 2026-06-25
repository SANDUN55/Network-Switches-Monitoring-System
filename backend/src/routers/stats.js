const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

router.get('/', async (req, res) => {
  try {
    const total = await prisma.switch.count();
    const online = await prisma.switch.count({ where: { status: 'UP' } });
    const offline = total - online;
    const availability = total > 0 ? Math.round((online / total) * 100) : 0;

    res.json({ total, online, offline, availability });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching stats' });
  }
});

module.exports = router;