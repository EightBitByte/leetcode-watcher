// checkAll.ts
//
// Implements a command to force check all saved user's leetcode statuses.

import { SlashCommandBuilder, ChatInputCommandInteraction, MessageFlags } from "discord.js";
import { solvedToday, userExists } from "../leetcode";
import { getUsers } from "../users";

const slashCommands = new SlashCommandBuilder()
  .setName('checkall')
  .setDescription('checks all saved users\' progress on LeetCode today')
  .addBooleanOption(option =>
    option.setName('timestamp')
      .setDescription('if enabled, also prints timestamp of solved problems')
      .setRequired(false));


const checkCommand = {
  data: slashCommands,
  async execute(interaction: ChatInputCommandInteraction) {
    console.log('Executing /checkAll command');

    const timestampsEnabled: boolean = interaction.options.getBoolean('timestamp')!;
    
    let users = Object.values(await getUsers());

    let reply: string = "";
    for (let i = 0; i < users.length; ++i) {
      const hasSolvedToday: string[] = await solvedToday(users[i].id, timestampsEnabled);
      reply += `[${users[i].id}](https://leetcode.com/u/${users[i].id}) `;

      if (hasSolvedToday.length == 0) {
          reply += "has NOT solved any LeetCode problems today! 😡\n";
      } else {
          reply += `has solved ${hasSolvedToday.length} LeetCode ${hasSolvedToday.length > 1 ? 'problems' : 'problem'} today! 😊\n`;
          hasSolvedToday.forEach((link => {reply += `- ${link}\n`;}))
      }

      if (i != users.length - 1)
        reply += '\n';
    }

      await interaction.reply(reply);
  },
};


export default checkCommand;