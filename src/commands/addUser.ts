// addUser.ts
//
// Implements a command to add a user to track.

import { SlashCommandBuilder, ChatInputCommandInteraction, MessageFlags } from "discord.js";
import { addUser } from "../users";

const slashCommands = new SlashCommandBuilder()
  .setName('add')
  .setDescription('adds a user to track the progress of')
  .addStringOption(option =>
    option.setName('username')
      .setDescription('specified user\'s LeetCode username')
      .setRequired(true));

const addUserCommand = {
  data: slashCommands,
  async execute(interaction: ChatInputCommandInteraction) {
    const username: string = interaction.options.getString('username')!;

    console.log('Executing /add', username);

    if (!await addUser(username))
      interaction.reply({
        content: "This user is either already in the system or does not exist.",
        flags: MessageFlags.Ephemeral,
      });
    else {
      interaction.reply({
        content: `User ${username} added.`,
        flags: MessageFlags.Ephemeral,
      })
    }
  }
}

export default addUserCommand;