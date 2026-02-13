const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const config = require('../config');
const axios = require('axios');

const pendingUsers = new Set();

async function handleButtons(interaction, client) {
    const parts = interaction.customId.split('_');
    const action = parts[0];

    if (action === 'buy') {
        if (!interaction.deferred && !interaction.replied) await interaction.deferReply({ ephemeral: true });

        if (pendingUsers.has(interaction.user.id)) {
            console.log(`[BLOCKED] ${interaction.user.username} - Masih ada pending order`);
            return interaction.editReply({ content: config.messages.pending_limit });
        }

        const id = parts.slice(1).join('_');
        const selectedClass = config.classes.find(c => c.id === id);
        if (!selectedClass) return interaction.editReply({ content: "Error: Class not found" });

        const orderId = `ORD-${Math.floor(Date.now() / 1000)}-${interaction.user.id.slice(-5)}`;
        
        console.log(`[NEW ORDER] User: ${interaction.user.username} | Class: ${selectedClass.label} | ID: ${orderId}`);

        try {
            const auth = Buffer.from(process.env.MIDTRANS_SERVER_KEY + ':').toString('base64');
            const isProd = process.env.MIDTRANS_IS_PRODUCTION === 'true';
            
            console.log(`[DEBUG] Mengirim ke: ${isProd ? 'PRODUCTION' : 'SANDBOX'}`);

            const response = await axios.post(
                `https://app.${isProd ? '' : 'sandbox.'}midtrans.com/snap/v1/transactions`,
                {
                    transaction_details: { order_id: orderId, gross_amount: selectedClass.price },
                    customer_details: { first_name: interaction.user.username }
                },
                { headers: { Authorization: `Basic ${auth}` } }
            );

            const dmEmbed = new EmbedBuilder()
                .setTitle(config.messages.payment_dm_title)
                .setDescription(`${config.messages.payment_dm_body}\n\nID: ${orderId}\nLINK: ${response.data.redirect_url}\n\n${config.messages.contact_admin}`)
                .setColor(0x000000);

            const row = new ActionRowBuilder().addComponents(
                new ButtonBuilder().setCustomId(`check_${orderId}_${selectedClass.id}`).setLabel("REFRESH").setStyle(ButtonStyle.Success),
                new ButtonBuilder().setCustomId(`cancel_${orderId}`).setLabel("CANCEL").setStyle(ButtonStyle.Danger)
            );

            await interaction.user.send({ embeds: [dmEmbed], components: [row] });
            pendingUsers.add(interaction.user.id);
            await interaction.editReply({ content: config.messages.check_dm });
            await sendLog(client, interaction.user, "PENDING", selectedClass.label);
            
        } catch (err) {
            console.log(`[ERROR] API Gagal: ${err.response?.data ? JSON.stringify(err.response.data) : err.message}`);
            await interaction.editReply({ content: "Error: Gagal membuat pembayaran. Cek Server Key!" });
        }
    }

    if (action === 'check' || action === 'cancel') {
        if (!interaction.deferred && !interaction.replied) await interaction.deferUpdate();
        const orderId = parts[1];

        if (action === 'cancel') {
            console.log(`[CANCEL] ${interaction.user.username} membatalkan ${orderId}`);
            pendingUsers.delete(interaction.user.id);
            return interaction.editReply({ content: config.messages.cancel_success, embeds: [], components: [] });
        }

        const classId = parts.slice(2).join('_');
        const selectedClass = config.classes.find(c => c.id === classId);

        try {
            const auth = Buffer.from(process.env.MIDTRANS_SERVER_KEY + ':').toString('base64');
            const isProd = process.env.MIDTRANS_IS_PRODUCTION === 'true';
            
            const response = await axios.get(
                `https://api.${isProd ? '' : 'sandbox.'}midtrans.com/v2/${orderId}/status`,
                { headers: { Authorization: `Basic ${auth}` } }
            );

            const status = response.data.transaction_status;
            console.log(`[STATUS] ${orderId} : ${status}`);
            
            if (status === 'settlement' || status === 'capture') {
                const guild = client.guilds.cache.get(process.env.GUILD_ID);
                const member = await guild.members.fetch(interaction.user.id).catch(() => null);
                
                if (member && selectedClass) await member.roles.add(selectedClass.roleId);

                pendingUsers.delete(interaction.user.id);
                const successEmbed = new EmbedBuilder()
                    .setTitle(config.messages.success_title)
                    .setDescription(`${config.messages.success_body}\n\nStatus: Success\nID: ${orderId}`)
                    .setColor(0x00FF00);

                await interaction.editReply({ embeds: [successEmbed], components: [] });
                await sendLog(client, interaction.user, "SUCCESS", selectedClass?.label || "Unknown");
            } else {
                await interaction.followUp({ content: `Payment Status: ${status}`, ephemeral: true });
            }
        } catch (err) {
            console.log(`[ERROR] Gagal cek status ${orderId}`);
            await interaction.followUp({ content: "Status: Not Found / Expired", ephemeral: true });
        }
    }
}

async function sendLog(client, user, status, className) {
    const channel = client.channels.cache.get(process.env.LOG_CHANNEL_ID);
    if (!channel) return;
    const logEmbed = new EmbedBuilder()
        .setTitle(config.messages.log_title)
        .setDescription(`User: <@${user.id}>\nStatus: ${status}\nClass: ${className}`)
        .setColor(status === "SUCCESS" ? 0x00FF00 : 0xFFFF00);
    await channel.send({ embeds: [logEmbed] });
}

module.exports = { handleButtons };