// bot.ts
//
// Implements the scheduling and basic function of the bot.

import { Client, GatewayIntentBits, TextChannel, Collection } from "discord.js";
import schedule from "node-schedule";
import dotenv from "dotenv";
import { getRecentSubmissions, solvedInLastHour } from "./leetcode";
import { readCommands } from "./read-commands"
import { Command } from "./types";

// Pull login token from the .env file
dotenv.config();
const TOKEN = process.env.DISCORD_TOKEN!;

export const client = new Client({ 
  intents: [GatewayIntentBits.Guilds]
});

let commands: Collection<string, Command> = readCommands();

client.once("ready", async () => {
  console.log(`Logged in as ${client.user?.tag} -- Ready.`);
});


client.on('interactionCreate', async (interaction) => {
    if (!interaction.isCommand()) return;

    const command = commands.get(interaction.commandName);

    if (!command) return;

    try {
        await command.execute(interaction);
    } catch (error) {
        console.error(error);
        await interaction.reply({ content: 'There was an error while executing this command!', ephemeral: true });
    }
});

client.login(TOKEN);