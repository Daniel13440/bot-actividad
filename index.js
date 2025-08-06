const { Client, GatewayIntentBits, Partials, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
require('dotenv').config();

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent],
  partials: [Partials.Message, Partials.Channel, Partials.Reaction]
});

const VOTES_NEEDED = 10;
const VOTE_ROLE_ID = '1399884228480733275'; // Cambia si usas otro rol

let voteCount = 0;

client.once('ready', () => {
  console.log(`✅ Bot conectado como ${client.user.tag}`);
});

client.on('messageCreate', async message => {
  if (message.content === '!votacion') {
    voteCount = 0;

    const embed = new EmbedBuilder()
      .setTitle('🔰 Votación de apertura 🔓')
      .setDescription(
        `¿Quieres disfrutar una experiencia inolvidable dentro del rol?

__**VOTA**__ ya para vivir una experiencia única en __**España District RP**__

` +
        `#️⃣ **Se necesitan mínimo ${VOTES_NEEDED} ✅ votos para poder abrir el servidor.**

` +
        `**Código:** \`udfaanag\`

|| Ping <@&${VOTE_ROLE_ID}> ||`
      )
      .setColor(0x00AEFF);

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('votar')
        .setLabel('✅ Votar')
        .setStyle(ButtonStyle.Success)
    );

    const voteMessage = await message.channel.send({ embeds: [embed], components: [row] });

    const collector = voteMessage.createMessageComponentCollector({
      filter: i => i.customId === 'votar',
      time: 60 * 60 * 1000 // 1 hora
    });

    const usersVoted = new Set();

    collector.on('collect', async i => {
      if (usersVoted.has(i.user.id)) {
        await i.reply({ content: '❌ Ya votaste.', ephemeral: true });
        return;
      }

      usersVoted.add(i.user.id);
      voteCount++;

      await i.reply({ content: '✅ ¡Tu voto ha sido contado!', ephemeral: true });

      if (voteCount === VOTES_NEEDED) {
        const openEmbed = new EmbedBuilder()
          .setTitle('🎉 En actividad 🔓')
          .setDescription(
            `El servidor se encuentra __**abierto**__ para tod@s, entra ya y no te pierdas de esta gran experiencia.

` +
            `**Código:** \`udfaanag\`
<@&${VOTE_ROLE_ID}>`
          )
          .setColor(0x00FF00);

        await voteMessage.edit({ embeds: [openEmbed], components: [] });
        collector.stop();
      }
    });
  }
});

client.login(process.env.TOKEN);
