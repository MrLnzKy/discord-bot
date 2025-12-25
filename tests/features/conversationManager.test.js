/**
 * Unit Tests for conversationManager.js
 */

const conversationManager = require('../../src/features/chatbot/conversationManager');

describe('conversationManager.js', () => {
    const testChannelId = 'test-channel-123';

    beforeEach(() => {
        // Clear conversation before each test
        conversationManager.clearConversation(testChannelId);
    });

    describe('getConversation', () => {
        test('should create new conversation for new channel', () => {
            const conversation = conversationManager.getConversation(testChannelId);

            expect(conversation).toBeDefined();
            expect(conversation.messages).toEqual([]);
            expect(conversation.initialized).toBe(false);
        });

        test('should return existing conversation', () => {
            const conv1 = conversationManager.getConversation(testChannelId);
            const conv2 = conversationManager.getConversation(testChannelId);

            expect(conv1).toBe(conv2);
        });
    });

    describe('addMessage', () => {
        test('should add message to conversation', () => {
            conversationManager.addMessage(testChannelId, 'user', 'Hello');

            const conversation = conversationManager.getConversation(testChannelId);
            expect(conversation.messages).toHaveLength(1);
            expect(conversation.messages[0].content).toBe('Hello');
            expect(conversation.messages[0].role).toBe('user');
        });

        test('should limit messages to MAX_MESSAGES', () => {
            // Add more than MAX_MESSAGES
            for (let i = 0; i < 25; i++) {
                conversationManager.addMessage(testChannelId, 'user', `Message ${i}`);
            }

            const conversation = conversationManager.getConversation(testChannelId);
            expect(conversation.messages.length).toBeLessThanOrEqual(20);
        });

        test('should update lastUpdate timestamp', () => {
            const beforeTime = Date.now();
            conversationManager.addMessage(testChannelId, 'user', 'Test');
            const conversation = conversationManager.getConversation(testChannelId);

            expect(conversation.lastUpdate).toBeGreaterThanOrEqual(beforeTime);
        });
    });

    describe('setSummary', () => {
        test('should set summary and mark as initialized', () => {
            conversationManager.setSummary(testChannelId, 'Test summary');

            const conversation = conversationManager.getConversation(testChannelId);
            expect(conversation.summary).toBe('Test summary');
            expect(conversation.initialized).toBe(true);
        });
    });

    describe('isInitialized', () => {
        test('should return false for new channel', () => {
            expect(conversationManager.isInitialized(testChannelId)).toBe(false);
        });

        test('should return true after summary set', () => {
            conversationManager.setSummary(testChannelId, 'Summary');
            expect(conversationManager.isInitialized(testChannelId)).toBe(true);
        });
    });

    describe('getFormattedContext', () => {
        test('should include system message with personality', () => {
            const messages = conversationManager.getFormattedContext(testChannelId);

            expect(messages.length).toBeGreaterThan(0);
            expect(messages[0].role).toBe('system');
            expect(messages[0].content).toContain('PRTS');
        });

        test('should include summary in system message if available', () => {
            conversationManager.setSummary(testChannelId, 'Test summary');
            const messages = conversationManager.getFormattedContext(testChannelId);

            expect(messages[0].content).toContain('Test summary');
        });

        test('should include conversation history', () => {
            conversationManager.addMessage(testChannelId, 'user', 'Hello');
            conversationManager.addMessage(testChannelId, 'assistant', 'Hi there!');

            const messages = conversationManager.getFormattedContext(testChannelId);

            // Should have system message + 2 conversation messages
            expect(messages.length).toBe(3);
            expect(messages[1].role).toBe('user');
            expect(messages[2].role).toBe('assistant');
        });
    });

    describe('setPersonality', () => {
        test('should set custom personality', () => {
            const customPersonality = 'Kamu adalah robot yang lucu';
            conversationManager.setPersonality(testChannelId, customPersonality);

            const conversation = conversationManager.getConversation(testChannelId);
            expect(conversation.personality).toBe(customPersonality);
        });
    });

    describe('clearConversation', () => {
        test('should remove conversation from manager', () => {
            conversationManager.addMessage(testChannelId, 'user', 'Test');
            conversationManager.clearConversation(testChannelId);

            const conversation = conversationManager.getConversation(testChannelId);
            expect(conversation.messages).toEqual([]);
            expect(conversation.initialized).toBe(false);
        });
    });

    describe('getStats', () => {
        test('should return correct stats', () => {
            conversationManager.addMessage(testChannelId, 'user', 'Test1');
            conversationManager.addMessage(testChannelId, 'assistant', 'Test2');
            conversationManager.setSummary(testChannelId, 'Summary');

            const stats = conversationManager.getStats(testChannelId);

            expect(stats.messageCount).toBe(2);
            expect(stats.initialized).toBe(true);
            expect(stats.lastUpdate).toBeDefined();
        });
    });

    describe('getActiveCount', () => {
        test('should return number of active conversations', () => {
            conversationManager.addMessage('channel1', 'user', 'Test');
            conversationManager.addMessage('channel2', 'user', 'Test');

            const count = conversationManager.getActiveCount();
            expect(count).toBeGreaterThanOrEqual(2);
        });
    });
});
