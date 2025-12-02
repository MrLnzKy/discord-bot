require("dotenv").config();
const { Client, GatewayIntentBits, Partials } = require("discord.js");
const {
  loadAllReminders,
  initReactionHandler,
} = require("./features/reminder/reminderScheduler");
const commandHandler = require("./utils/commandHandler");
const logger = require("./utils/logger");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMessageReactions,
  ],
  partials: [Partials.Message, Partials.Channel, Partials.Reaction],
});

client.once("clientReady", () => {
  logger.info(`Bot login sebagai ${client.user.tag}`);

  // Init reaction handler
  initReactionHandler(client);

  // Load reminders
  loadAllReminders(client);
});

client.on("messageCreate", async (message) => {
  if (message.author.bot) return;
  if (!message.content.startsWith("!prts")) return;

  await commandHandler(client, message);
});

client.on("error", (error) => {
  logger.error("Client error:", error);
});

client.login(process.env.DISCORD_TOKEN);

module.exports = { client };
