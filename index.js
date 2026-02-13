require('dotenv').config();
const { Client, GatewayIntentBits, Partials } = require('discord.js');
const config = require('./config');
const { handleButtons } = require('./handlers/buttonHandler');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.DirectMessages,
        GatewayIntentBits.GuildMembers
    ],
    partials: [Partials.Channel]
});

client.on('messageCreate', async (message) => {
    if (message.content === '!setup' && !message.author.bot) {
        const setup = require('./commands/setup');
        await setup.execute(message);
    }
});

client.on('interactionCreate', async (interaction) => {
    if (interaction.isButton()) {
        await handleButtons(interaction, client);
    }
});

client.login(process.env.TOKEN);