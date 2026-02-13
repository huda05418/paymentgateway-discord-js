const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const config = require('../config');

module.exports = {
    async execute(message) {
        const embed = new EmbedBuilder()
            .setTitle(config.setup.title)
            .setDescription(config.setup.description)
            .setColor(config.setup.color);

        const row = new ActionRowBuilder();
        config.classes.forEach(item => {
            row.addComponents(
                new ButtonBuilder()
                    .setCustomId(`buy_${item.id}`)
                    .setLabel(item.label)
                    .setStyle(ButtonStyle.Primary)
            );
        });

        await message.channel.send({ embeds: [embed], components: [row] });
    }
};