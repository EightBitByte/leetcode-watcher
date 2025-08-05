// users.ts
//
// Stores and reads information about users.
import fs from "fs/promises";

import { userExists, getUserAvatar } from "./leetcode"

const dataPath = './data/user-info.json'

type UserEntry = {
  id: string,
  avatarURL: string,
}

/**
 * Adds a user to track.
 * @param userId The leetcode user id to add.
 * 
 */
export async function addUser(userId: string) : Promise<boolean> {
  if(!await userExists(userId)) {
    console.error('users/addUser: User doesn\'t exist.');
    return false;
  }

  try {
    const data = await fs.readFile(dataPath, 'utf-8');
    const userInfo = JSON.parse(data);

    if (!userInfo[userId]) {
      userInfo[userId] = {
        id: userId,
        avatarURL: await getUserAvatar(userId),
      } as UserEntry;
    }

    return true;
  } catch (error) {
    console.error('Error adding user:', error);
    return false;
  }
}
