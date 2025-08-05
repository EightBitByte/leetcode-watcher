// users.ts
//
// Stores and reads information about users.
import * as fs from "fs/promises"
import * as path from "path";

import { userExists, getUserAvatar } from "./leetcode"

const dataPath = './data/user-info.json'

type UserEntry = {
  id: string,
  avatarURL: string,
}

async function createDataDirIfNotExists() {
  const directoryPath = path.dirname(dataPath);

  try {
    await fs.mkdir(directoryPath, { recursive: true });
  } catch (error) {
    console.error(`Error creating directory '${directoryPath}':`, error);
    throw error;
  }

  try {
    await fs.access(dataPath, fs.constants.F_OK);
    console.log(`File '${dataPath}' already exists.`);
  } catch (error: any) {
    if (error.code === 'ENOENT') {
      console.log(`File '${dataPath}' does not exist. Creating...`);
      await fs.writeFile(dataPath, "{\n\n}");
      console.log(`File '${dataPath}' created successfully.`);
    } else {
      console.error(`Error accessing file '${dataPath}':`, error);
      throw error;
    }
  }
}

/**
 * Adds a user to track.
 * @param userId The leetcode user id to add.
 */
export async function addUser(userId: string) : Promise<boolean> {
  if(!await userExists(userId)) {
    console.error('users/addUser: User doesn\'t exist.');
    return false;
  }

  await createDataDirIfNotExists();

  try {
    const data = await fs.readFile(dataPath, 'utf-8');
    const userInfo = JSON.parse(data);

    if (!userInfo[userId]) {
      userInfo[userId] = {
        id: userId,
        avatarURL: await getUserAvatar(userId),
      } as UserEntry;
    }

    fs.writeFile(dataPath, JSON.stringify(userInfo))

    return true;
  } catch (error) {
    console.error('Error adding user:', error);
    return false;
  }
}

/**
 * Adds a user to track.
 * @param userId The leetcode user id to add.
 */
export async function removeUser(userId: string) : Promise<boolean> {
  if(!await userExists(userId)) {
    console.error('users/removeUser: User doesn\'t exist.');
    return false;
  }

  await createDataDirIfNotExists();

  try {
    const data = await fs.readFile(dataPath, 'utf-8');
    const userInfo = JSON.parse(data);

    if (userInfo[userId]) {
      delete userInfo[userId];
    } else {
      return false;
    }

    fs.writeFile(dataPath, JSON.stringify(userInfo))

    return true;
  } catch (error) {
    console.error('Error removing user:', error);
    return false;
  }
}

export async function getUsers() : Promise<{[key: string] : UserEntry}> {
  await createDataDirIfNotExists();

  try {
    const data = await fs.readFile(dataPath, 'utf-8');
    const userInfo = JSON.parse(data);

    return userInfo;
  } catch (error) {
    console.error('Error getting users:', error);
    return {};
  }
}