import { SlashCommandBuilder, ChatInputCommandInteraction } from "discord.js";
import { getUserAvatar } from "../leetcode";

const slashCommands = new SlashCommandBuilder()
  .setName('avatar')
  .setDescription('gets the user\'s avatar on leetcode')
  .addStringOption(option =>
    option.setName('username')
    .setDescription('user\'s LeetCode username')
    .setRequired(true));
  
const getAvatarCommand = {
  data: slashCommands,
  async execute(interaction: ChatInputCommandInteraction) {
    console.log('Executing /avatar command')

    const username: string = interaction.options.getString('username')!;

    let reply: string = await getUserAvatar(username);

    await interaction.reply(reply);
  }
}

export default getAvatarCommand;