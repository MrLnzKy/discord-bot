/**
 * Unit Tests for pgrHandler.js
 */

const fs = require('fs');
const path = require('path');
const pgrHandler = require('../../src/features/image/pgrHandler');
const { MockMessage } = require('../mocks/discord.mock');

jest.mock('fs');
jest.mock('discord.js', () => ({
    AttachmentBuilder: jest.fn().mockImplementation((filePath) => ({ filePath })),
}));

describe('pgrHandler.js', () => {
    let mockMessage;

    beforeEach(() => {
        jest.clearAllMocks();
        mockMessage = new MockMessage('!prts pgr dark bianca');
    });

    test('should send image when character and element are found', async () => {
        fs.existsSync = jest.fn().mockReturnValue(true);
        fs.readdirSync = jest.fn().mockReturnValue(['bianca.png', 'lucia.png']);

        await pgrHandler.send(mockMessage, 'pgr dark bianca');

        expect(mockMessage.reply).toHaveBeenCalled();
        const replyArg = mockMessage.reply.mock.calls[0][0];
        expect(replyArg.files).toBeDefined();
        expect(replyArg.files).toHaveLength(1);
    });

    test('should handle invalid format (missing element or name)', async () => {
        await pgrHandler.send(mockMessage, 'pgr dark');

        expect(mockMessage.reply).toHaveBeenCalledWith('❌ Format: !prts pgr <element> <name>');
    });

    test('should handle folder not found', async () => {
        fs.existsSync = jest.fn().mockReturnValue(false);

        await pgrHandler.send(mockMessage, 'pgr unknown bianca');

        expect(mockMessage.reply).toHaveBeenCalledWith('❌ Folder unknown tidak ditemukan.');
    });

    test('should handle character not found', async () => {
        fs.existsSync = jest.fn().mockReturnValue(true);
        fs.readdirSync = jest.fn().mockReturnValue(['bianca.png', 'lucia.png']);

        await pgrHandler.send(mockMessage, 'pgr dark unknown');

        expect(mockMessage.reply).toHaveBeenCalledWith(
            '❌ Gambar "unknown" dengan element "dark" tidak ditemukan 😢'
        );
    });

    test('should handle case insensitive search', async () => {
        fs.existsSync = jest.fn().mockReturnValue(true);
        fs.readdirSync = jest.fn().mockReturnValue(['Bianca.png', 'Lucia.png']);

        await pgrHandler.send(mockMessage, 'pgr DARK BIANCA');

        expect(mockMessage.reply).toHaveBeenCalled();
        const replyArg = mockMessage.reply.mock.calls[0][0];
        expect(replyArg.files).toHaveLength(1);
    });

    test('should find partial matches', async () => {
        fs.existsSync = jest.fn().mockReturnValue(true);
        fs.readdirSync = jest.fn().mockReturnValue(['bianca_build.png', 'lucia.png']);

        await pgrHandler.send(mockMessage, 'pgr dark bia');

        expect(mockMessage.reply).toHaveBeenCalled();
        const replyArg = mockMessage.reply.mock.calls[0][0];
        expect(replyArg.files).toHaveLength(1);
    });

    test('should handle multi-word character names', async () => {
        fs.existsSync = jest.fn().mockReturnValue(true);
        fs.readdirSync = jest.fn().mockReturnValue(['alpha crimson.png']);

        await pgrHandler.send(mockMessage, 'pgr fire alpha crimson');

        expect(mockMessage.reply).toHaveBeenCalled();
        const replyArg = mockMessage.reply.mock.calls[0][0];
        expect(replyArg.files).toHaveLength(1);
    });
});
