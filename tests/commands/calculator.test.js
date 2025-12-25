/**
 * Unit Tests for calculator.js
 */

const calculator = require('../../src/commands/calculator');
const { MockMessage } = require('../mocks/discord.mock');

describe('calculator.js', () => {
    let mockMessage;

    beforeEach(() => {
        mockMessage = new MockMessage('!prts 10 + 5');
    });

    describe('calculate function', () => {
        test('should perform addition correctly', async () => {
            const mathMatch = ['10 + 5', '10', '+', '5'];
            await calculator.calculate(mockMessage, mathMatch);

            expect(mockMessage.reply).toHaveBeenCalled();
            const replyArg = mockMessage.reply.mock.calls[0][0];
            expect(replyArg.embeds).toBeDefined();
            expect(replyArg.embeds[0].data.fields[1].value).toContain('15');
        });

        test('should perform subtraction correctly', async () => {
            const mathMatch = ['20 - 8', '20', '-', '8'];
            await calculator.calculate(mockMessage, mathMatch);

            const replyArg = mockMessage.reply.mock.calls[0][0];
            expect(replyArg.embeds[0].data.fields[1].value).toContain('12');
        });

        test('should perform multiplication correctly', async () => {
            const mathMatch = ['7 * 6', '7', '*', '6'];
            await calculator.calculate(mockMessage, mathMatch);

            const replyArg = mockMessage.reply.mock.calls[0][0];
            expect(replyArg.embeds[0].data.fields[1].value).toContain('42');
        });

        test('should perform division correctly', async () => {
            const mathMatch = ['20 / 4', '20', '/', '4'];
            await calculator.calculate(mockMessage, mathMatch);

            const replyArg = mockMessage.reply.mock.calls[0][0];
            expect(replyArg.embeds[0].data.fields[1].value).toContain('5');
        });

        test('should handle division by zero', async () => {
            const mathMatch = ['10 / 0', '10', '/', '0'];
            await calculator.calculate(mockMessage, mathMatch);

            expect(mockMessage.reply).toHaveBeenCalledWith('❌ Tidak bisa bagi 0 🚫');
        });

        test('should handle decimal results', async () => {
            const mathMatch = ['10 / 3', '10', '/', '3'];
            await calculator.calculate(mockMessage, mathMatch);

            const replyArg = mockMessage.reply.mock.calls[0][0];
            const result = replyArg.embeds[0].data.fields[1].value;
            expect(result).toContain('3.333');
        });

        test('should handle negative numbers', async () => {
            const mathMatch = ['5 - 10', '5', '-', '10'];
            await calculator.calculate(mockMessage, mathMatch);

            const replyArg = mockMessage.reply.mock.calls[0][0];
            expect(replyArg.embeds[0].data.fields[1].value).toContain('-5');
        });

        test('should create embed with proper structure', async () => {
            const mathMatch = ['10 + 5', '10', '+', '5'];
            await calculator.calculate(mockMessage, mathMatch);

            const replyArg = mockMessage.reply.mock.calls[0][0];
            const embed = replyArg.embeds[0];

            expect(embed.data.title).toContain('Kalkulator');
            expect(embed.data.fields).toHaveLength(2);
            expect(embed.data.fields[0].name).toBe('Input');
            expect(embed.data.fields[1].name).toBe('Hasil');
        });
    });
});
