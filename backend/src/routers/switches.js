const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

router.get('/', async (req, res) => {
  try {
    const switches = await prisma.switch.findMany({ orderBy: { createdAt: 'desc' } });
    res.json(switches);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching switches' });
  }
});

router.post('/', async (req, res) => {
  try {
    const sw = await prisma.switch.create({ data: req.body });
    res.status(201).json(sw);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const sw = await prisma.switch.update({
      where: { id: parseInt(req.params.id) },
      data: req.body
    });
    res.json(sw);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await prisma.switch.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ message: 'Switch deleted successfully' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;