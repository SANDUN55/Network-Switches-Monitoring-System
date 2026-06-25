const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

router.get('/', async (req, res) => {
  try {
    const alerts = await prisma.alert.findMany({
      include: { switch: true },
      orderBy: { createdAt: 'desc' },
      take: 100
    });
    res.json(alerts);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching alerts' });
  }
});

module.exports = router;