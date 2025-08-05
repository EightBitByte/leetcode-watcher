// leetcode.ts
//
// Implements the actual fetching from leetcode's graphql API.

import axios from "axios";

interface Submission {
  timestamp: number;
  statusDisplay: string;
  title: string;
  titleSlug: string;
}

const SECONDS_IN_HR = 3600;
const SECONDS_IN_DAY = 86400;

/**
 * Investigates whether or not the user is registered with Leetcode.
 * @param username The username of the potential user to check
 * @returns True if the username is registered with Leetcode.
 */
export async function userExists(username: string): Promise<Boolean> {
  const query = `
      query getUserProfile($username: String!) {
        matchedUser(username: $username) {
          username
        }
      }
    `;

    try {
      const response = await axios.post(
        "https://leetcode.com/graphql",
        {
          query,
          variables: { username }, 
        },
        {
          headers: { "Content-Type": "application/json" },
        }
      );

      return response.data.data.matchedUser !== null;
    } catch (error) {
      console.error("Error fetching LeetCode data:", error);
      return false;
    }
}


/**
 * Returns a list of the user's most recent submissions.
 * @param username The username of the potential user to check
 * @returns A list of {@link Submission}s.
 */
export async function getRecentSubmissions(username: string): Promise<Submission[]> {
  const query = `
    {
      recentSubmissionList(username: "${username}", limit: 10) {
        timestamp
        statusDisplay
        title
        titleSlug
      }
    }
  `;

  try {
    const response = await axios.post("https://leetcode.com/graphql", { query }, {
      headers: { "Content-Type": "application/json" }
    });

    return response.data.data.recentSubmissionList;
  } catch (error) {
    console.error("Error fetching LeetCode data:", error);
    return [];
  }
}


/**
 * Checks the submissions for a timestamp within the past hour.
 * @param submissions A list of {@link Submission}s to iterate over.
 * @returns Whether or not the player has solved a problem in the past hour.
 */
export function solvedInLastHour(submissions: Submission[]): boolean {
  const oneHourAgo = Math.floor(Date.now() / 1000) - SECONDS_IN_HR;

  return submissions.some(submission =>
    submission.timestamp >= oneHourAgo 
    && submission.statusDisplay === "Accepted"
  );
}


/**
 * Culls the repeat submissions from a list of submissions.
 * @param submissions A list of {@link Submission}s to iterate over.
 * @returns A list of unique {@link Submission}s from the inputted submissions.
 */
function getUniqueSubmissions(submissions: Submission[]): Submission[] {
  const uniqueSubmissions: { [title: string]: Submission } = {};

    for (const submission of submissions) {
        // If the title is not in the object, add it. Otherwise, choose the latest one based on timestamp.
        if (!uniqueSubmissions[submission.title] || submission.timestamp > uniqueSubmissions[submission.title].timestamp) {
            uniqueSubmissions[submission.title] = submission;
        }
    }

    // Convert the object values to an array and return the unique submissions
    return Object.values(uniqueSubmissions);
}


/**
 * Returns and formats today's solved submissions of the user.
 * @param username The username of the Leetcode user to check.
 * @param timestampsEnabled Whether or not to include timestamps
 * @returns A list of solved submissions as strings.
 */
export async function solvedToday(username: string, timestampsEnabled: boolean): Promise<string[]> {
  // TODO: Add timezones so it checks based on PDT/PST, rather than just 24 hours ago.
  const twentyFourHoursAgo = Math.floor(Date.now() / 1000) - SECONDS_IN_DAY;
  let submissions: Submission[] = await getRecentSubmissions(username);

  console.log(`Checking ${username}'s submissions for daily update..`);
  console.log(submissions);

  try {
    return getUniqueSubmissions(submissions.filter(submission =>
      submission.timestamp >= twentyFourHoursAgo 
      && submission.statusDisplay === "Accepted"
    )).map(submission => 
      `[${submission.title}](https://leetcode.com/problems/${submission.titleSlug})${timestampsEnabled ? ` <t:${submission.timestamp}:t>` : ""}`);
  } catch (error) {
    console.error("Error fetching LeetCode data:", error);
    return [];
  }
}
