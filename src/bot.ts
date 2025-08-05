// bot.ts
//
// Implements the scheduling and basic function of the bot.

import { Client, GatewayIntentBits, Collection, MessageFlags } from "discord.js";
import dotenv from "dotenv";
import * as fs from 'fs';
import * as path from 'path';
import { Command } from "./types";

// Pull login token from the .env file
dotenv.config();
const TOKEN = process.env.DISCORD_TOKEN!;

export const client = new Client({
    intents: [GatewayIntentBits.Guilds]
});

// Create a collection to hold your commands
const commands: Collection<string, Command> = new Collection();

// Correctly read and load commands after bot startup
function loadCommands() {
    const commandsPath = path.join(__dirname, 'commands');
    const commandFiles = fs.readdirSync(commandsPath)
        .filter(file => file.endsWith('.ts') || file.endsWith('.js'));

    for (const file of commandFiles) {
        const command = require(path.join(commandsPath, file)).default;
        commands.set(command.data.name, command);
    }
}

client.once("ready", async () => {
    console.log(`Logged in as ${client.user?.tag} -- Ready.`);
    
    // Load commands after the bot is ready to ensure everything is set up correctly
    loadCommands();
});

client.on('interactionCreate', async (interaction) => {
    // Only handle command interactions
    if (!interaction.isChatInputCommand()) return;

    const command = commands.get(interaction.commandName);

    if (!command) {
        console.error(`No command matching ${interaction.commandName} was found.`);
        return;
    }

    try {
        await command.execute(interaction);
    } catch (error) {
        console.error(error);
        if (interaction.deferred || interaction.replied) {
            await interaction.followUp({ 
              content: 'There was an error while executing this command!', 
              flags: MessageFlags.Ephemeral,
            });
        } else {
            await interaction.reply({ 
              content: 'There was an error while executing this command!', 
              flags: MessageFlags.Ephemeral,
            });
        }
    }
});

client.login(TOKEN);