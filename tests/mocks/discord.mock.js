/**
 * Mock Discord.js objects for testing
 */

// Mock Message
class MockMessage {
    constructor(content, author = {}, channel = {}) {
        this.content = content;
        this.author = author.id ? author : { id: '123456789', username: 'TestUser', bot: false };
        this.channel = channel.id ? channel : { id: '987654321', send: jest.fn() };
        this.guild = { id: '111222333' };
        this.createdTimestamp = Date.now();
        this.react = jest.fn();
        this.reply = jest.fn();
        this.delete = jest.fn();
    }
}

// Mock User
class MockUser {
    constructor(id = '123456789', username = 'TestUser', bot = false) {
        this.id = id;
        this.username = username;
        this.bot = bot;
        this.tag = `${username}#0000`;
    }

    toString() {
        return `<@${this.id}>`;
    }
}

// Mock Channel
class MockChannel {
    constructor(id = '987654321') {
        this.id = id;
        this.type = 0; // Text channel
        this.messages = {
            fetch: jest.fn(),
        };
        this.send = jest.fn().mockResolvedValue(new MockMessage('Bot response'));
    }
}

// Mock Client
class MockClient {
    constructor() {
        this.user = new MockUser('999999999', 'BotUser', true);
        this.channels = {
            cache: new Map(),
            fetch: jest.fn(),
        };
        this.users = {
            cache: new Map(),
            fetch: jest.fn(),
        };
    }
}

// Mock Embed Builder
class MockEmbedBuilder {
    constructor() {
        this.data = {};
    }

    setTitle(title) {
        this.data.title = title;
        return this;
    }

    setDescription(description) {
        this.data.description = description;
        return this;
    }

    setColor(color) {
        this.data.color = color;
        return this;
    }

    addFields(...fields) {
        this.data.fields = [...(this.data.fields || []), ...fields];
        return this;
    }

    setFooter(footer) {
        this.data.footer = footer;
        return this;
    }

    setTimestamp(timestamp) {
        this.data.timestamp = timestamp;
        return this;
    }

    toJSON() {
        return this.data;
    }
}

// Mock Reaction Collector
class MockReactionCollector {
    constructor(message, filter, options = {}) {
        this.message = message;
        this.filter = filter;
        this.options = options;
        this.collected = new Map();
        this.on = jest.fn((event, callback) => {
            this.callbacks = this.callbacks || {};
            this.callbacks[event] = callback;
            return this;
        });
        this.stop = jest.fn();
    }

    // Helper to simulate reactions
    simulateReaction(emoji, user) {
        if (this.callbacks && this.callbacks.collect) {
            const reaction = { emoji: { name: emoji }, users: { remove: jest.fn() } };
            this.callbacks.collect(reaction, user);
        }
    }

    // Helper to simulate end
    simulateEnd(reason = 'time') {
        if (this.callbacks && this.callbacks.end) {
            this.callbacks.end(this.collected, reason);
        }
    }
}

module.exports = {
    MockMessage,
    MockUser,
    MockChannel,
    MockClient,
    MockEmbedBuilder,
    MockReactionCollector,
};
