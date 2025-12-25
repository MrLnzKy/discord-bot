/**
 * Unit Tests for commandSuggestion.js
 */

const {
    findSimilarCommand,
    generateSuggestionEmbed,
    availableCommands,
} = require('../../src/utils/commandSuggestion');

describe('commandSuggestion.js', () => {
    describe('findSimilarCommand', () => {
        test('should find exact match', () => {
            const result = findSimilarCommand('remind');
            expect(result.suggestion).toBe('remind');
            expect(result.score).toBeGreaterThanOrEqual(0.9);
        });

        test('should find similar command with typo', () => {
            const result = findSimilarCommand('reminde');
            expect(result).not.toBeNull();
            expect(result.suggestion).toBe('remind');
            expect(result.score).toBeGreaterThan(0.4);
        });

        test('should find command without space', () => {
            const result = findSimilarCommand('helpreminder');
            expect(result).not.toBeNull();
            expect(result.suggestion).toBe('help reminder');
        });

        test('should handle empty input', () => {
            const result = findSimilarCommand('');
            expect(result).toBeNull();
        });

        test('should not match math expressions', () => {
            const result = findSimilarCommand('10 + 5');
            expect(result).toBeNull();
        });

        test('should not match very different strings', () => {
            const result = findSimilarCommand('xyz123abc');
            expect(result).toBeNull();
        });

        test('should be case insensitive', () => {
            const result = findSimilarCommand('REMIND');
            expect(result.suggestion).toBe('remind');
        });

        test('should handle multiple typos', () => {
            const result = findSimilarCommand('remiender');
            expect(result).not.toBeNull();
            expect(result.suggestion).toBe('reminders');
        });
    });

    describe('generateSuggestionEmbed', () => {
        test('should generate suggestion embed for similar command', () => {
            const embed = generateSuggestionEmbed('reminde');
            expect(embed.title).toContain('Mungkin Maksud Anda?');
            expect(embed.description).toContain('reminde');
            expect(embed.fields).toHaveLength(2);
            expect(embed.fields[0].name).toBe('💡 Saran Command');
        });

        test('should generate no suggestion embed for unknown command', () => {
            const embed = generateSuggestionEmbed('xyz123abc');
            expect(embed.title).toContain('Command Tidak Dikenali');
            expect(embed.description).toContain('xyz123abc');
            expect(embed.fields).toHaveLength(1);
            expect(embed.fields[0].name).toBe('💡 Command Populer');
        });

        test('should show high confidence for exact match', () => {
            const embed = generateSuggestionEmbed('remind');
            expect(embed.fields[0].value).toContain('Tinggi');
        });

        test('should include footer', () => {
            const embed = generateSuggestionEmbed('test');
            expect(embed.footer).toBeDefined();
            expect(embed.footer.text).toBeTruthy();
        });
    });

    describe('availableCommands', () => {
        test('should export available commands list', () => {
            expect(Array.isArray(availableCommands)).toBe(true);
            expect(availableCommands.length).toBeGreaterThan(0);
            expect(availableCommands).toContain('remind');
            expect(availableCommands).toContain('help');
        });
    });
});
