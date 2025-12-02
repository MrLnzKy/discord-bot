const schedule = require("node-schedule");
const { EmbedBuilder } = require("discord.js");
const reminderManager = require("./reminderManager");

const activeJobs = new Map();
const reminderAttempts = new Map();
const clientReference = new Map();
const activeMessages = new Map(); // Track message ID -> reminder ID

let globalClient = null;

async function scheduleReminder(client, reminder) {
  if (!globalClient) globalClient = client;

  const targetDate = new Date(reminder.targetDate);

  clientReference.set(reminder.id, client);

  const job = schedule.scheduleJob(targetDate, async () => {
    reminderAttempts.set(reminder.id, 0);
    await sendReminderWithSnooze(client, reminder);
  });

  activeJobs.set(reminder.id, job);
  console.log(
    `📅 Reminder scheduled: ${reminder.message} at ${targetDate.toLocaleString(
      "id-ID",
      { timeZone: "Asia/Jakarta" }
    )}`
  );
}

async function sendReminderWithSnooze(client, reminder, isSnooze = false) {
  try {
    if (!globalClient) globalClient = client;

    const currentAttempt = (reminderAttempts.get(reminder.id) || 0) + 1;
    reminderAttempts.set(reminder.id, currentAttempt);

    console.log(`\n=== SENDING REMINDER #${currentAttempt} ===`);
    console.log(
      `Time: ${new Date().toLocaleString("id-ID", {
        timeZone: "Asia/Jakarta",
      })}`
    );
    console.log(`Message: ${reminder.message}`);
    console.log(`User ID: ${reminder.userId}`);
    console.log(`Reminder ID: ${reminder.id}`);
    console.log(`Is Snooze: ${isSnooze}`);

    const channel = await client.channels.fetch(reminder.channelId);
    console.log(`✅ Channel: ${channel.name}`);

    const embed = new EmbedBuilder()
      .setColor(isSnooze ? "#FFA500" : "#FF6B6B")
      .setTitle(
        isSnooze
          ? `⏰ REMINDER (PENGULANGAN #${currentAttempt - 1})`
          : "⏰ REMINDER"
      )
      .setDescription(reminder.message)
      .addFields({
        name: "Untuk",
        value: `<@${reminder.userId}>`,
      })
      .setFooter({
        text: isSnooze
          ? `⚠️ Tidak ada reaksi, mengingatkan kembali (Percobaan #${currentAttempt})`
          : "React dengan ✅ untuk konfirmasi, atau diabaikan akan diingatkan lagi dalam 2 menit",
      })
      .setTimestamp();

    const sentMessage = await channel.send({
      content: `<@${reminder.userId}>`,
      embeds: [embed],
    });
    console.log(`✅ Message sent! ID: ${sentMessage.id}`);

    // Track message
    activeMessages.set(sentMessage.id, {
      reminderId: reminder.id,
      userId: reminder.userId,
      sentAt: Date.now(),
      timeout: 120000, // 2 menit
      confirmed: false,
    });

    // Add reaction
    await sentMessage.react("✅");
    console.log(`✅ Bot reaction added`);
    console.log(`⏳ Waiting for reaction... (2 minutes)`);
    console.log(
      `   Message tracked: ${sentMessage.id} -> Reminder ${reminder.id}`
    );

    // Set timeout untuk snooze
    const timeoutId = setTimeout(async () => {
      const messageData = activeMessages.get(sentMessage.id);

      if (!messageData) {
        console.log(`⚠️ Message data not found for ${sentMessage.id}`);
        return;
      }

      if (messageData.confirmed) {
        console.log(`✅ Already confirmed, skipping timeout`);
        return;
      }

      console.log(`\n⏰ ===== TIMEOUT REACHED =====`);
      console.log(`Message ID: ${sentMessage.id}`);
      console.log(`Reminder ID: ${reminder.id}`);
      console.log(`Confirmed: ${messageData.confirmed}`);
      console.log(
        `Time: ${new Date().toLocaleString("id-ID", {
          timeZone: "Asia/Jakarta",
        })}`
      );

      // Remove from tracking
      activeMessages.delete(sentMessage.id);

      console.log(`\n⚠️ NO REACTION - WILL SEND REMINDER AGAIN`);

      const storedClient = clientReference.get(reminder.id);
      if (!storedClient) {
        console.error(`❌ Client reference not found\n`);
        return;
      }

      // Check if reminder still exists
      if (!reminderManager.reminderExists(reminder.id)) {
        console.log(`⚠️ Reminder was deleted manually, skipping snooze\n`);
        return;
      }

      console.log(`🔁 Executing snooze NOW...`);

      try {
        await sendReminderWithSnooze(storedClient, reminder, true);
        console.log(`✅ Snooze sent\n`);
      } catch (error) {
        console.error(`❌ Error sending snooze:`, error);
      }
    }, 120000); // 2 menit

    // Store timeout ID
    activeMessages.get(sentMessage.id).timeoutId = timeoutId;
  } catch (error) {
    console.error(`\n❌ ERROR in sendReminderWithSnooze:`, error);
    console.error(error.stack);

    const attempts = reminderAttempts.get(reminder.id) || 0;
    if (attempts < 5) {
      console.log(`\n🔄 Will retry in 30 seconds... (${attempts + 1}/5)`);

      setTimeout(async () => {
        const storedClient = clientReference.get(reminder.id);
        if (storedClient) {
          await sendReminderWithSnooze(storedClient, reminder, true);
        }
      }, 30000);
    } else {
      console.error(`\n❌ Max retries reached for: ${reminder.message}`);
      reminderManager.removeReminder(reminder.id);
      activeJobs.delete(reminder.id);
      reminderAttempts.delete(reminder.id);
      clientReference.delete(reminder.id);
    }
  }
}

// HANDLER UNTUK REACTION
async function handleReaction(reaction, user) {
  // Ignore bot reactions
  if (user.bot) return;

  // Check if this message is tracked
  const messageData = activeMessages.get(reaction.message.id);
  if (!messageData) return;

  console.log(`\n🔍 Reaction on tracked message:`);
  console.log(`   Message ID: ${reaction.message.id}`);
  console.log(`   Reminder ID: ${messageData.reminderId}`);
  console.log(`   Emoji: ${reaction.emoji.name}`);
  console.log(`   User: ${user.tag} (${user.id})`);
  console.log(`   Expected User: ${messageData.userId}`);
  console.log(`   Already Confirmed: ${messageData.confirmed}`);

  // Check if valid reaction
  if (
    reaction.emoji.name === "✅" &&
    user.id === messageData.userId &&
    !messageData.confirmed
  ) {
    console.log(`\n✅ ===== VALID REACTION - CONFIRMING! =====`);

    // Mark as confirmed
    messageData.confirmed = true;

    // Clear timeout
    if (messageData.timeoutId) {
      clearTimeout(messageData.timeoutId);
      console.log(`⏰ Timeout cleared`);
    }

    // Get reminder info
    const reminderId = messageData.reminderId;
    const reminder = reminderManager.getReminderById(reminderId);

    if (!reminder) {
      console.log(`⚠️ Reminder not found in storage`);
      activeMessages.delete(reaction.message.id);
      return;
    }

    // Cleanup
    reminderManager.removeReminder(reminderId);
    activeJobs.delete(reminderId);
    reminderAttempts.delete(reminderId);
    clientReference.delete(reminderId);
    activeMessages.delete(reaction.message.id);

    console.log(`🗑️ Reminder data cleaned up`);

    // Update message
    const confirmedEmbed = new EmbedBuilder()
      .setColor("#00FF88")
      .setTitle("✅ REMINDER DIKONFIRMASI")
      .setDescription(reminder.message)
      .addFields({
        name: "Dikonfirmasi oleh",
        value: `<@${user.id}>`,
      })
      .setTimestamp();

    try {
      await reaction.message.edit({
        content: `<@${user.id}>`,
        embeds: [confirmedEmbed],
      });
      console.log(`✅ Message updated to confirmed state\n`);
    } catch (error) {
      console.error(`❌ Error updating message:`, error);
    }
  }
}

function cancelScheduledReminder(reminderId) {
  console.log(`\n🗑️ Cancelling reminder: ${reminderId}`);

  if (activeJobs.has(reminderId)) {
    activeJobs.get(reminderId).cancel();
    activeJobs.delete(reminderId);
    console.log(`✅ Active job cancelled`);
  }

  // Find and remove tracked messages
  for (const [messageId, data] of activeMessages.entries()) {
    if (data.reminderId === reminderId) {
      if (data.timeoutId) {
        clearTimeout(data.timeoutId);
      }
      activeMessages.delete(messageId);
      console.log(`✅ Message tracking removed: ${messageId}`);
    }
  }

  if (reminderAttempts.has(reminderId)) {
    reminderAttempts.delete(reminderId);
  }

  if (clientReference.has(reminderId)) {
    clientReference.delete(reminderId);
  }

  console.log(`✅ Reminder cancelled successfully\n`);
}

function loadAllReminders(client) {
  if (!globalClient) globalClient = client;

  const reminders = reminderManager.getActiveReminders();

  console.log(`\n📋 === LOADING REMINDERS ===`);
  console.log(
    `Time: ${new Date().toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })}`
  );
  console.log(`Found: ${reminders.length} active reminders`);

  reminders.forEach((reminder, index) => {
    const targetDate = new Date(reminder.targetDate);
    const now = new Date();

    console.log(`\n[${index + 1}] ${reminder.message}`);
    console.log(`    ID: ${reminder.id}`);
    console.log(
      `    Target: ${targetDate.toLocaleString("id-ID", {
        timeZone: "Asia/Jakarta",
      })}`
    );
    console.log(`    User: ${reminder.userId}`);
    console.log(`    Channel: ${reminder.channelId}`);

    if (targetDate > now) {
      scheduleReminder(client, reminder);
      const diff = Math.round((targetDate - now) / 1000 / 60);
      console.log(`    ✅ Scheduled (in ${diff} minutes)`);
    } else {
      reminderManager.removeReminder(reminder.id);
      console.log(`    ⚠️ Expired - removed`);
    }
  });

  console.log(`\n📋 Total loaded: ${reminders.length} reminders`);
  console.log(`=========================\n`);
}

function getJobsStatus() {
  return {
    activeJobs: activeJobs.size,
    trackedMessages: activeMessages.size,
    attempts: reminderAttempts.size,
    clientRefs: clientReference.size,
  };
}

function initReactionHandler(client) {
  client.on("messageReactionAdd", handleReaction);
  console.log(`✅ Reaction handler initialized`);
}

module.exports = {
  scheduleReminder,
  loadAllReminders,
  cancelScheduledReminder,
  getJobsStatus,
  initReactionHandler,
  handleReaction,
};
