const { Client, GatewayIntentBits, Partials, REST, Routes, SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
require('dotenv').config();

const client = new Client({
  intents: [GatewayIntentBits.Guilds],
  partials: [Partials.Message, Partials.Channel, Partials.Reaction]
});

const VOTES_NEEDED = 10;
const VOTE_ROLE_ID = '1399884228480733275'; // Cambialo si querés

const commands = [
  new SlashCommandBuilder()
    .setName('apertura')
    .setDescription('Inicia la votación para abrir el servidor'),
].map(command => command.toJSON());

const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);

(async () => {
  try {
    console.log('Registrando comandos slash...');
    await rest.put(
      Routes.applicationCommands(process.env.CLIENT_ID),
      { body: commands }
    );
    console.log('Comandos registrados.');
  } catch (error) {
    console.error(error);
  }
})();

let voteCount = 0;
const usersVoted = new Set();

client.once('ready', () => {
  console.log(`Bot conectado como ${client.user.tag}`);
});

client.on('interactionCreate', async interaction => {
  if (!interaction.isChatInputCommand()) return;

  if (interaction.commandName === 'apertura') {
    voteCount = 0;
    usersVoted.clear();

    const embed = new EmbedBuilder()
      .setTitle('🔰 Votación de apertura 🔓')
      .setDescription(
        `¿Quieres disfrutar una experiencia inolvidable dentro del rol?\n\n__**VOTA**__ ya para vivir una experiencia única en __**España District RP**__\n\n` +
        `#️⃣ **Se necesitan mínimo ${VOTES_NEEDED} ✅ votos para poder abrir el servidor.**\n\n` +
        `**Código:** \`udfaanag\`\n\n|| Ping <@&${VOTE_ROLE_ID}> ||`
      )
      .setColor(0x00AEFF);

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('votar')
        .setLabel('✅ Votar')
        .setStyle(ButtonStyle.Success)
    );

    const voteMessage = await interaction.reply({ embeds: [embed], components: [row], fetchReply: true });

    const collector = voteMessage.createMessageComponentCollector({
      filter: i => i.customId === 'votar',
      time: 60 * 60 * 1000,
    });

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
            `El servidor se encuentra __**abierto**__ para tod@s, entra ya y no te pierdas de esta gran experiencia.\n\n` +
            `**Código:** \`udfaanag\`\n<@&${VOTE_ROLE_ID}>`
          )
          .setColor(0x00FF00);

        await voteMessage.edit({ embeds: [openEmbed], components: [] });
        collector.stop();
      }
    });
  }
});

client.login(process.env.TOKEN);
