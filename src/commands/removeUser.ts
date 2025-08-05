// removeUser.ts
//
// Implements a command to remove a user from tracking.

import { SlashCommandBuilder, ChatInputCommandInteraction, MessageFlags } from "discord.js";
import { removeUser } from "../users";

const slashCommands = new SlashCommandBuilder()
  .setName('remove')
  .setDescription('removes a user to track the progress of')
  .addStringOption(option =>
    option.setName('username')
      .setDescription('specified user\'s LeetCode username')
      .setRequired(true));

const removeUserCommand = {
  data: slashCommands,
  async execute(interaction: ChatInputCommandInteraction) {
    const username: string = interaction.options.getString('username')!;

    console.log('Executing /remove', username);

    if (!await removeUser(username))
      interaction.reply({
        content: `User ${username} is not in the system.`,
        flags: MessageFlags.Ephemeral,
      });
    else {
      interaction.reply({
        content: `User ${username} removed.`,
        flags: MessageFlags.Ephemeral,
      })
    }
  }
}

export default removeUserCommand;