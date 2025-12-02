const fs = require("fs");
const path = require("path");

const REMINDERS_FILE = path.join(__dirname, "../../data/reminders.json");

class ReminderManager {
  constructor() {
    this.ensureDataDir();
    this.reminders = this.loadReminders();
  }

  ensureDataDir() {
    const dataDir = path.dirname(REMINDERS_FILE);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
  }

  loadReminders() {
    try {
      if (fs.existsSync(REMINDERS_FILE)) {
        const data = fs.readFileSync(REMINDERS_FILE, "utf8");
        return JSON.parse(data);
      }
    } catch (error) {
      console.error("Error loading reminders:", error);
    }
    return [];
  }

  saveReminders() {
    try {
      fs.writeFileSync(
        REMINDERS_FILE,
        JSON.stringify(this.reminders, null, 2),
        "utf8"
      );
    } catch (error) {
      console.error("Error saving reminders:", error);
    }
  }

  addReminder(userId, channelId, message, targetDate, createdBy) {
    const reminder = {
      id: Date.now() + Math.random(),
      userId,
      channelId,
      message,
      targetDate: targetDate.toISOString(),
      createdAt: new Date().toISOString(),
      createdBy: createdBy || userId,
    };

    this.reminders.push(reminder);
    this.saveReminders();
    return reminder;
  }

  removeReminder(reminderId) {
    const beforeLength = this.reminders.length;
    this.reminders = this.reminders.filter((r) => r.id !== reminderId);
    const afterLength = this.reminders.length;

    if (beforeLength !== afterLength) {
      this.saveReminders();
      return true;
    }
    return false;
  }

  getActiveReminders() {
    const now = new Date();
    return this.reminders.filter((r) => new Date(r.targetDate) > now);
  }

  getUserReminders(userId) {
    const now = new Date();
    return this.reminders.filter(
      (r) =>
        (r.userId === userId || r.createdBy === userId) &&
        new Date(r.targetDate) > now
    );
  }

  // ===== TAMBAHAN METHODS BARU =====

  /**
   * Get all reminders (termasuk yang expired)
   * @returns {Array} All reminders
   */
  getAllReminders() {
    return this.reminders;
  }

  /**
   * Get reminder by ID
   * @param {number} reminderId - Reminder ID
   * @returns {Object|undefined} Reminder object or undefined
   */
  getReminderById(reminderId) {
    return this.reminders.find((r) => r.id === reminderId);
  }

  /**
   * Check if reminder exists
   * @param {number} reminderId - Reminder ID
   * @returns {boolean} True if exists
   */
  reminderExists(reminderId) {
    return this.reminders.some((r) => r.id === reminderId);
  }

  /**
   * Get total reminder count
   * @returns {number} Total reminders
   */
  getCount() {
    return this.reminders.length;
  }

  /**
   * Get active reminder count
   * @returns {number} Active reminders count
   */
  getActiveCount() {
    const now = new Date();
    return this.reminders.filter((r) => new Date(r.targetDate) > now).length;
  }

  /**
   * Clean expired reminders
   * @returns {number} Number of removed reminders
   */
  cleanExpiredReminders() {
    const now = new Date();
    const beforeLength = this.reminders.length;
    this.reminders = this.reminders.filter((r) => new Date(r.targetDate) > now);
    const afterLength = this.reminders.length;

    if (beforeLength !== afterLength) {
      this.saveReminders();
      return beforeLength - afterLength;
    }
    return 0;
  }
}

module.exports = new ReminderManager();
