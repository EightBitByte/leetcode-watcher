// deploy-commands.ts
//
// Deploys the commands to Discord.

import { REST, Routes, SlashCommandBuilder } from 'discord.js';
import * as fs from 'fs';
import * as path from 'path';

// Load environment variables for token and client ID
require('dotenv').config();
const token = process.env.DISCORD_TOKEN!;
const clientId = process.env.CLIENT_ID!;
const guildId = process.env.GUILD_ID!; // You'll need to add GUILD_ID to your .env file

// Ensure required environment variables are present
if (!token || !clientId || !guildId) {
    console.error('Missing required environment variables. Ensure DISCORD_TOKEN, CLIENT_ID, and GUILD_ID are set.');
    process.exit(1);
}

const commands: any[] = [];

// Read all command files from the 'commands' folder
const commandFiles = fs.readdirSync(path.join(__dirname, 'commands'))
    .filter(file => file.endsWith('.ts') || file.endsWith('.js'));

console.log(`Found ${commandFiles.length} commands.`);

for (const file of commandFiles) {
    const command = require(path.join(__dirname, 'commands', file)).default;
    if (command.data instanceof SlashCommandBuilder) {
        commands.push(command.data.toJSON());
    } else {
        commands.push(command.data);
    }
}

// Create a new REST instance and set the token
const rest = new REST({ version: '10' }).setToken(token);

// Deploy the commands
(async () => {
    try {
        console.log(`Started refreshing ${commands.length} application (/) commands.`);

        const data = await rest.put(
            Routes.applicationGuildCommands(clientId, guildId),
            { body: commands },
        );

        console.log(`Successfully reloaded ${Array.isArray(data) ? data.length : 0} application (/) commands.`);
    } catch (error) {
        console.error(error);
    }
})();