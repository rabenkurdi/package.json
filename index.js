require('dotenv').config();
const http = require('http');
const { Client, GatewayIntentBits, PermissionsBitField } = require('discord.js');

const PORT = process.env.PORT || 3000;
http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('Bot is alive!');
}).listen(PORT, () => {
  console.log(`Keep-alive server running on port ${PORT}`);
});

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers
  ]
});

const PREFIX = '!';

client.once('ready', () => {
  console.log(`Bot is online: ${client.user.tag}`);
});

client.on('messageCreate', async (message) => {
  if (message.author.bot || !message.content.startsWith(PREFIX)) return;

  const args = message.content.slice(PREFIX.length).trim().split(/\s+/);
  const command = args.shift().toLowerCase();

  if (command === 'clear') {
    if (!message.member.permissions.has(PermissionsBitField.Flags.ManageMessages)) {
      return message.reply('تۆ دەسەڵاتا ژێبرنا نامەیان نینە.');
    }
    const amount = parseInt(args[0], 10);
    if (isNaN(amount) || amount < 1 || amount > 100) {
      return message.reply('ژمارەیەکێ د ناڤبەرا 1 بۆ 100 بنڤیسە.');
    }
    await message.channel.bulkDelete(amount, true);
    const msg = await message.channel.send(`${amount} نامە هاتنە ژێبرن.`);
    setTimeout(() => msg.delete().catch(() => {}), 3000);
  }

  if (command === 'lock') {
    if (!message.member.permissions.has(PermissionsBitField.Flags.ManageChannels)) {
      return message.reply('تۆ دەسەڵاتا قفڵکرنا کەناڵی نینە.');
    }
    await message.channel.permissionOverwrites.edit(message.guild.roles.everyone, {
      SendMessages: false
    });
    message.reply('کەناڵ هاتە قفڵکرن.');
  }

  if (command === 'unlock') {
    if (!message.member.permissions.has(PermissionsBitField.Flags.ManageChannels)) {
      return message.reply('تۆ دەسەڵاتا ڤەکرنا کەناڵی نینە.');
    }
    await message.channel.permissionOverwrites.edit(message.guild.roles.everyone, {
      SendMessages: true
    });
    message.reply('کەناڵ هاتە ڤەکرن.');
  }
});

client.login(process.env.DISCORD_TOKEN);
