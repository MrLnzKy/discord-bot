/**
 * Unit Tests for reminderParser.js
 */

const { parseWaktu } = require('../../src/features/reminder/reminderParser');

describe('reminderParser.js - parseWaktu', () => {
    beforeEach(() => {
        // Mock current time for consistent testing
        jest.useFakeTimers();
        jest.setSystemTime(new Date('2025-12-24T10:00:00'));
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    describe('Format: YYYY-MM-DD HH:mm', () => {
        test('should parse full datetime format', () => {
            const result = parseWaktu('2025-12-25 15:30');
            expect(result).toBeInstanceOf(Date);
            expect(result.getFullYear()).toBe(2025);
            expect(result.getMonth()).toBe(11); // December
            expect(result.getDate()).toBe(25);
            expect(result.getHours()).toBe(15);
            expect(result.getMinutes()).toBe(30);
        });

        test('should handle midnight time', () => {
            const result = parseWaktu('2025-12-31 00:00');
            expect(result.getHours()).toBe(0);
            expect(result.getMinutes()).toBe(0);
        });

        test('should handle end of day time', () => {
            const result = parseWaktu('2025-12-31 23:59');
            expect(result.getHours()).toBe(23);
            expect(result.getMinutes()).toBe(59);
        });
    });

    describe('Format: YYYY-MM-DD (date only)', () => {
        test('should parse date only format and set time to 00:00', () => {
            const result = parseWaktu('2025-12-25');
            expect(result).toBeInstanceOf(Date);
            expect(result.getFullYear()).toBe(2025);
            expect(result.getMonth()).toBe(11);
            expect(result.getDate()).toBe(25);
            expect(result.getHours()).toBe(0);
            expect(result.getMinutes()).toBe(0);
            expect(result.getSeconds()).toBe(0);
        });

        test('should handle leap year date', () => {
            const result = parseWaktu('2024-02-29');
            expect(result.getDate()).toBe(29);
        });
    });

    describe('Format: HH:mm (time only)', () => {
        test('should parse time only and use current date', () => {
            const result = parseWaktu('15:30');
            expect(result).toBeInstanceOf(Date);
            expect(result.getFullYear()).toBe(2025);
            expect(result.getMonth()).toBe(11);
            expect(result.getDate()).toBe(24);
            expect(result.getHours()).toBe(15);
            expect(result.getMinutes()).toBe(30);
        });

        test('should handle midnight time only', () => {
            const result = parseWaktu('00:00');
            expect(result.getHours()).toBe(0);
            expect(result.getMinutes()).toBe(0);
        });

        test('should handle end of day time only', () => {
            const result = parseWaktu('23:59');
            expect(result.getHours()).toBe(23);
            expect(result.getMinutes()).toBe(59);
        });
    });

    describe('Invalid formats', () => {
        test('should return null for invalid format', () => {
            expect(parseWaktu('invalid')).toBeNull();
            expect(parseWaktu('12-25-2025')).toBeNull();
            expect(parseWaktu('25/12/2025')).toBeNull();
            expect(parseWaktu('2025/12/25')).toBeNull();
        });

        test('should return null for empty string', () => {
            expect(parseWaktu('')).toBeNull();
        });

        test('should return null for partial datetime', () => {
            expect(parseWaktu('2025-12-25 15')).toBeNull();
            expect(parseWaktu('15:30:00')).toBeNull(); // seconds not supported
        });
    });

    describe('Edge cases', () => {
        test('should handle single digit hours/minutes with leading zeros', () => {
            const result = parseWaktu('09:05');
            expect(result.getHours()).toBe(9);
            expect(result.getMinutes()).toBe(5);
        });

        test('should not accept single digit without leading zeros', () => {
            expect(parseWaktu('9:5')).toBeNull();
        });
    });
});
