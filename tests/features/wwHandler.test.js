/**
 * Unit Tests for wwHandler.js
 */

const fs = require('fs');
const path = require('path');
const wwHandler = require('../../src/features/image/wwHandler');
const { MockMessage } = require('../mocks/discord.mock');

jest.mock('fs');
jest.mock('discord.js', () => ({
    AttachmentBuilder: jest.fn().mockImplementation((filePath) => ({ filePath })),
}));

describe('wwHandler.js', () => {
    let mockMessage;

    beforeEach(() => {
        jest.clearAllMocks();
        mockMessage = new MockMessage('!prts ww jiyan');
    });

    test('should send image when character is found', async () => {
        fs.existsSync = jest.fn().mockReturnValue(true);
        fs.readdirSync = jest.fn().mockReturnValue(['jiyan.png', 'rover.png']);

        await wwHandler.send(mockMessage, 'ww jiyan');

        expect(mockMessage.reply).toHaveBeenCalled();
        const replyArg = mockMessage.reply.mock.calls[0][0];
        expect(replyArg.files).toBeDefined();
        expect(replyArg.files).toHaveLength(1);
    });

    test('should handle folder not found', async () => {
        fs.existsSync = jest.fn().mockReturnValue(false);

        await wwHandler.send(mockMessage, 'ww jiyan');

        expect(mockMessage.reply).toHaveBeenCalledWith('❌ Folder model/ww_build tidak ditemukan.');
    });

    test('should handle character not found', async () => {
        fs.existsSync = jest.fn().mockReturnValue(true);
        fs.readdirSync = jest.fn().mockReturnValue(['jiyan.png', 'rover.png']);

        await wwHandler.send(mockMessage, 'ww unknown');

        expect(mockMessage.reply).toHaveBeenCalledWith('❌ Gambar tidak ditemukan 😢');
    });

    test('should handle case insensitive search', async () => {
        fs.existsSync = jest.fn().mockReturnValue(true);
        fs.readdirSync = jest.fn().mockReturnValue(['Jiyan.png', 'Rover.png']);

        await wwHandler.send(mockMessage, 'ww JIYAN');

        expect(mockMessage.reply).toHaveBeenCalled();
        const replyArg = mockMessage.reply.mock.calls[0][0];
        expect(replyArg.files).toHaveLength(1);
    });

    test('should find partial matches', async () => {
        fs.existsSync = jest.fn().mockReturnValue(true);
        fs.readdirSync = jest.fn().mockReturnValue(['jiyan_build.png', 'rover.png']);

        await wwHandler.send(mockMessage, 'ww jiy');

        expect(mockMessage.reply).toHaveBeenCalled();
        const replyArg = mockMessage.reply.mock.calls[0][0];
        expect(replyArg.files).toHaveLength(1);
    });
});
