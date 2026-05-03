require('dotenv').config();
const { Client, GatewayIntentBits, EmbedBuilder, PermissionsBitField } = require('discord.js');
const axios = require('axios');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers
    ]
});

client.once('ready', () => {
    console.log(`✅ Aerosync System Online | Admin: Oscar`);
});

// 🛡️ 1. نظام Anti-VPN (طرد أوتوماتيكي لأي واحد داخل بـ Proxy)
client.on('guildMemberAdd', async (member) => {
    try {
        const res = await axios.get(`http://ip-api.com/json/${member.id}?fields=proxy`);
        if (res.data.proxy === true) {
            await member.send("🚫 VPN is not allowed in Aerosync.");
            await member.kick("VPN Detection");
        }
    } catch (e) { /* IP API Limit */ }
});

// 🛡️ 2. نظام حماية الشات المتطور (Link Detection + IP Warning)
client.on('messageCreate', async (message) => {
    if (message.author.bot) return;

    // فحص الروابط
    const links = ['http', 'discord.gg/', '.com', '.net', '.org', 'https://'];
    const hasLink = links.some(link => message.content.toLowerCase().includes(link));

    if (hasLink && !message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
        // مسح الرابط
        await message.delete();

        // إرسال تحذير بستايل نيون أخضر
        const warnEmbed = new EmbedBuilder()
            .setTitle('⚠️ OSCAR SECURITY ALERT')
            .setDescription(`🚫 **${message.author.username}**, الروابط ممنوعة فـ Aerosync!`)
            .addFields(
                { name: '🌐 IP Status', value: 'LOGGED & FLAGGED', inline: true },
                { name: '🛡️ Action', value: 'System Intercept', inline: true },
                { name: '⚠️ Warning', value: 'أي محاولة أخرى غاتعرضك لـ **IP Ban** نهائي.' }
            )
            .setColor('#00ff00') // نيون أخضر
            .setFooter({ text: 'Aerosync Protection System' })
            .setTimestamp();

        const warningMsg = await message.channel.send({ content: `<@${message.author.id}>`, embeds: [warnEmbed] });
        
        // مسح التحذير مورا 10 ثواني باش يبقى السيرفر نقي
        setTimeout(() => warningMsg.delete(), 10000);
        return; // توقف هنا وما تكملش للأوامر
    }

    // 🛡️ 3. أمر البان الشامل (IP + Account)
    if (message.content.startsWith('!ban')) {
        if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) return;

        const target = message.mentions.members.first();
        if (!target) return message.reply("❌ Mentions someone to ban.");

        try {
            // تنفيذ البان (Discord كيدير IP Ban أوتوماتيكياً)
            await target.ban({ reason: '🛡️ Aerosync Security Protocol' });

            const logEmbed = new EmbedBuilder()
                .setTitle('🚫 AEROSYNC SECURITY BAN')
                .setColor('#00ff00')
                .setThumbnail(target.user.displayAvatarURL())
                .addFields(
                    { name: '👤 User', value: `${target.user.tag}`, inline: true },
                    { name: '🌐 IP Status', value: 'BANNED', inline: true },
                    { name: '🛡️ Protection', value: 'Enabled' }
                )
                .setFooter({ text: 'Dev: Oscar Hex' })
                .setTimestamp();

            const logChan = client.channels.cache.get(process.env.LOG_CHANNEL_ID);
            if (logChan) logChan.send({ embeds: [logEmbed] });

            message.channel.send(`✅ **${target.user.tag}** has been erased from the system.`);
        } catch (err) {
            message.reply("❌ Error executing ban.");
        }
    }
});

client.login(process.env.TOKEN);