/**
 * Unit Tests for embedBuilder.js
 */

const { createReminderEmbed, createErrorEmbed } = require('../../src/utils/embedBuilder');

describe('embedBuilder.js', () => {
    describe('createReminderEmbed', () => {
        test('should create valid reminder embed', () => {
            const targetDate = new Date('2025-12-24T15:00:00');
            const message = 'Test reminder';
            const id = '123456';
            const userMention = '<@987654321>';

            const embed = createReminderEmbed(targetDate, message, id, userMention);

            expect(embed).toBeDefined();
            expect(embed.data.color).toBe(0x00FF88);
            expect(embed.data.title).toContain('Reminder Berhasil Dibuat');
            expect(embed.data.fields).toHaveLength(3);
            expect(embed.data.footer.text).toContain(id);
        });

        test('should handle reminder without user mention', () => {
            const targetDate = new Date('2025-12-24T15:00:00');
            const message = 'Test reminder';
            const id = '123456';

            const embed = createReminderEmbed(targetDate, message, id);

            expect(embed).toBeDefined();
            expect(embed.data.fields[2].value).toBe('Diri sendiri');
        });

        test('should include all required fields', () => {
            const targetDate = new Date('2025-12-24T15:00:00');
            const message = 'Test';
            const id = '111';
            const userMention = '<@222>';

            const embed = createReminderEmbed(targetDate, message, id, userMention);

            const fieldNames = embed.data.fields.map(f => f.name);
            expect(fieldNames).toContain('📅 Waktu');
            expect(fieldNames).toContain('📝 Pesan');
            expect(fieldNames).toContain('👤 Untuk');
        });

        test('should format date in Indonesian locale', () => {
            const targetDate = new Date('2025-12-24T15:00:00');
            const embed = createReminderEmbed(targetDate, 'Test', '123', '<@456>');

            const timeField = embed.data.fields.find(f => f.name === '📅 Waktu');
            expect(timeField.value).toBeTruthy();
        });
    });

    describe('createErrorEmbed', () => {
        test('should create valid error embed', () => {
            const title = 'Test Error';
            const description = 'This is an error message';

            const embed = createErrorEmbed(title, description);

            expect(embed).toBeDefined();
            expect(embed.data.color).toBe(0xFF0000);
            expect(embed.data.title).toContain('❌');
            expect(embed.data.title).toContain(title);
            expect(embed.data.description).toBe(description);
        });

        test('should handle long error descriptions', () => {
            const title = 'Error';
            const description = 'A'.repeat(500);

            const embed = createErrorEmbed(title, description);

            expect(embed.data.description).toBe(description);
        });

        test('should always include error emoji', () => {
            const embed = createErrorEmbed('Test', 'Description');
            expect(embed.data.title).toContain('❌');
        });
    });
});
