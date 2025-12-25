/**
 * Unit Tests for reminderManager.js
 */

const fs = require('fs');
const path = require('path');

// Mock filesystem untuk testing
jest.mock('fs');

describe('reminderManager.js', () => {
    let ReminderManager;
    let manager;

    beforeEach(() => {
        jest.clearAllMocks();

        // Mock fs methods
        fs.existsSync = jest.fn().mockReturnValue(false);
        fs.mkdirSync = jest.fn();
        fs.readFileSync = jest.fn().mockReturnValue('[]');
        fs.writeFileSync = jest.fn();

        // Clear module cache and reload
        jest.resetModules();
        ReminderManager = require('../../src/features/reminder/reminderManager');
        manager = ReminderManager;
        manager.reminders = []; // Reset state
    });

    describe('addReminder', () => {
        test('should add reminder successfully', () => {
            const userId = '123456';
            const channelId = '789012';
            const message = 'Test reminder';
            const targetDate = new Date('2025-12-25T15:00:00');

            const reminder = manager.addReminder(userId, channelId, message, targetDate);

            expect(reminder).toBeDefined();
            expect(reminder.userId).toBe(userId);
            expect(reminder.channelId).toBe(channelId);
            expect(reminder.message).toBe(message);
            expect(reminder.id).toBeDefined();
        });

        test('should generate unique ID for each reminder', () => {
            const targetDate = new Date('2025-12-25T15:00:00');

            const reminder1 = manager.addReminder('user1', 'ch1', 'msg1', targetDate);
            const reminder2 = manager.addReminder('user2', 'ch2', 'msg2', targetDate);

            expect(reminder1.id).not.toBe(reminder2.id);
        });

        test('should set createdBy to userId if not provided', () => {
            const targetDate = new Date('2025-12-25T15:00:00');
            const reminder = manager.addReminder('user123', 'ch1', 'msg', targetDate);

            expect(reminder.createdBy).toBe('user123');
        });

        test('should use provided createdBy if given', () => {
            const targetDate = new Date('2025-12-25T15:00:00');
            const reminder = manager.addReminder('user123', 'ch1', 'msg', targetDate, 'creator456');

            expect(reminder.createdBy).toBe('creator456');
        });
    });

    describe('removeReminder', () => {
        test('should remove existing reminder', () => {
            const targetDate = new Date('2025-12-25T15:00:00');
            const reminder = manager.addReminder('user1', 'ch1', 'msg', targetDate);

            const result = manager.removeReminder(reminder.id);

            expect(result).toBe(true);
            expect(manager.reminders).not.toContainEqual(reminder);
        });

        test('should return false for non-existent reminder', () => {
            const result = manager.removeReminder(999999);

            expect(result).toBe(false);
        });
    });

    describe('getActiveReminders', () => {
        beforeEach(() => {
            jest.useFakeTimers();
            jest.setSystemTime(new Date('2025-12-24T10:00:00'));
        });

        afterEach(() => {
            jest.useRealTimers();
        });

        test('should return only future reminders', () => {
            const futureDate = new Date('2025-12-25T15:00:00');
            const pastDate = new Date('2025-12-23T15:00:00');

            manager.addReminder('user1', 'ch1', 'future', futureDate);
            manager.addReminder('user2', 'ch2', 'past', pastDate);

            const active = manager.getActiveReminders();

            expect(active).toHaveLength(1);
            expect(active[0].message).toBe('future');
        });

        test('should return empty array if no active reminders', () => {
            const pastDate = new Date('2025-12-23T15:00:00');
            manager.addReminder('user1', 'ch1', 'past', pastDate);

            const active = manager.getActiveReminders();

            expect(active).toHaveLength(0);
        });
    });

    describe('getUserReminders', () => {
        beforeEach(() => {
            jest.useFakeTimers();
            jest.setSystemTime(new Date('2025-12-24T10:00:00'));
        });

        afterEach(() => {
            jest.useRealTimers();
        });

        test('should return reminders for specific user', () => {
            const futureDate = new Date('2025-12-25T15:00:00');

            manager.addReminder('user1', 'ch1', 'msg1', futureDate);
            manager.addReminder('user2', 'ch2', 'msg2', futureDate);

            const userReminders = manager.getUserReminders('user1');

            expect(userReminders).toHaveLength(1);
            expect(userReminders[0].userId).toBe('user1');
        });

        test('should include reminders created by user for others', () => {
            const futureDate = new Date('2025-12-25T15:00:00');

            manager.addReminder('user2', 'ch1', 'for user2', futureDate, 'user1');

            const userReminders = manager.getUserReminders('user1');

            expect(userReminders).toHaveLength(1);
            expect(userReminders[0].createdBy).toBe('user1');
        });
    });

    describe('getReminderById', () => {
        test('should return reminder by ID', () => {
            const targetDate = new Date('2025-12-25T15:00:00');
            const reminder = manager.addReminder('user1', 'ch1', 'msg', targetDate);

            const found = manager.getReminderById(reminder.id);

            expect(found).toBeDefined();
            expect(found.id).toBe(reminder.id);
        });

        test('should return undefined for non-existent ID', () => {
            const found = manager.getReminderById(999999);

            expect(found).toBeUndefined();
        });
    });

    describe('getCount and getActiveCount', () => {
        beforeEach(() => {
            jest.useFakeTimers();
            jest.setSystemTime(new Date('2025-12-24T10:00:00'));
        });

        afterEach(() => {
            jest.useRealTimers();
        });

        test('should return correct total count', () => {
            const futureDate = new Date('2025-12-25T15:00:00');
            const pastDate = new Date('2025-12-23T15:00:00');

            manager.addReminder('user1', 'ch1', 'future', futureDate);
            manager.addReminder('user2', 'ch2', 'past', pastDate);

            expect(manager.getCount()).toBe(2);
        });

        test('should return correct active count', () => {
            const futureDate = new Date('2025-12-25T15:00:00');
            const pastDate = new Date('2025-12-23T15:00:00');

            manager.addReminder('user1', 'ch1', 'future', futureDate);
            manager.addReminder('user2', 'ch2', 'past', pastDate);

            expect(manager.getActiveCount()).toBe(1);
        });
    });
});
