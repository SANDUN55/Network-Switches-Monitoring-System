const cron = require('node-cron');
const { exec } = require('child_process');
const { PrismaClient } = require('@prisma/client');
const nodemailer = require('nodemailer');

const prisma = new PrismaClient();

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: { 
    user: process.env.EMAIL_USER, 
    pass: process.env.EMAIL_PASS 
  }
});

async function checkSwitch(sw) {
  return new Promise((resolve) => {
    const pingCmd = process.platform === 'win32' 
      ? `ping -n 3 -w 2000 ${sw.ipAddress}` 
      : `ping -c 3 -W 2 ${sw.ipAddress}`;

    exec(pingCmd, { timeout: 4000 }, (error, stdout, stderr) => {
      const output = (stdout + (stderr || '')).toLowerCase();

      // Improved logic for real reachability
      let isAlive = false;

      if (
        output.includes('ttl=') ||           // Normal successful reply
        output.includes('bytes=') ||         // Received data
        output.includes('time=') ||          // Has response time
        (output.includes('reply from') && !output.includes('unreachable'))
      ) {
        isAlive = true;
      }

      // Special case: If it says "Destination host unreachable" → treat as DOWN
      if (output.includes('destination host unreachable') || 
          output.includes('request timed out') && output.includes('lost = 3')) {
        isAlive = false;
      }

      const newStatus = isAlive ? 'UP' : 'DOWN';

      console.log(`📡 ${sw.name} (${sw.ipAddress}) → ${newStatus} | Alive: ${isAlive}`);

      if (newStatus !== sw.status && sw.status !== 'MAINTENANCE') {
        updateSwitchStatus(sw, newStatus);
      } else {
        // Update lastSeen even if status didn't change
        prisma.switch.update({
          where: { id: sw.id },
          data: { lastSeen: new Date() }
        }).catch(() => {});
      }

      resolve();
    });
  });
}

async function updateSwitchStatus(sw, newStatus) {
  await prisma.switch.update({
    where: { id: sw.id },
    data: { 
      status: newStatus, 
      lastSeen: new Date() 
    }
  });

  await createAlertAndNotify(sw, newStatus);
}

async function createAlertAndNotify(sw, newStatus) {
  const message = `${sw.name} is now ${newStatus}`;

  await prisma.alert.create({
    data: {
      switchId: sw.id,
      eventType: newStatus,
      message: `${message} | IP: ${sw.ipAddress}`
    }
  });

  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: process.env.EMAIL_USER,
      subject: newStatus === 'DOWN' ? `🚨 ALERT - ${sw.name} is DOWN` : `✅ ${sw.name} is BACK UP`,
      text: `${message}\nIP: ${sw.ipAddress}\nTime: ${new Date().toLocaleString()}`
    });
  } catch (e) {}
}

function startMonitoring() {
  console.log('⚡ Fast Monitoring Started (every 10 seconds)');

  cron.schedule('*/10 * * * * *', async () => {
    try {
      const switches = await prisma.switch.findMany();
      await Promise.all(switches.map(sw => checkSwitch(sw)));
    } catch (err) {
      console.error('Monitoring cycle error:', err);
    }
  });
}

module.exports = { startMonitoring };