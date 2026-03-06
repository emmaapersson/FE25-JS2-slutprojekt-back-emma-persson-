import fs from "fs/promises";
import type { Member, Assignment } from "./types";
import path from "path";

//Members
export const membersPath = path.join(__dirname, "../data/members.json");

export const readMembers = async (): Promise<Member[]> => {
  try {
    const data = await fs.readFile(membersPath, "utf-8");
    return JSON.parse(data);
  } catch (error) {
    throw new Error(`Error reading data: ${error}`);
  }
};

export const writeMembers = async (member: Member[]) => {
  try {
    await fs.writeFile(membersPath, JSON.stringify(member, null, 2));
  } catch (error) {
    throw new Error(`Error writing data: ${error}`);
  }
};

//Assignments
export const assignmentsPath = path.join(__dirname, "../data/assignments.json");

export const readAssignments = async (): Promise<Assignment[]> => {
  try {
    const data = await fs.readFile(assignmentsPath, "utf-8");
    return JSON.parse(data);
  } catch (error) {
    throw new Error(`Error reading data: ${error}`);
  }
};

export const writeAssignments = async (assignment: Assignment[]) => {
  try {
    await fs.writeFile(assignmentsPath, JSON.stringify(assignment, null, 2));
  } catch (error) {
    throw new Error(`Error writing data: ${error}`);
  }
};
