"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.writeAssignments = exports.readAssignments = exports.assignmentsPath = exports.writeMembers = exports.readMembers = exports.membersPath = void 0;
const promises_1 = __importDefault(require("fs/promises"));
const path_1 = __importDefault(require("path"));
//Members
exports.membersPath = path_1.default.join(__dirname, "../data/members.json");
const readMembers = async () => {
    try {
        const data = await promises_1.default.readFile(exports.membersPath, "utf-8");
        return JSON.parse(data);
    }
    catch (error) {
        throw new Error(`Error reading data: ${error}`);
    }
};
exports.readMembers = readMembers;
const writeMembers = async (member) => {
    try {
        await promises_1.default.writeFile(exports.membersPath, JSON.stringify(member, null, 2));
    }
    catch (error) {
        throw new Error(`Error writing data: ${error}`);
    }
};
exports.writeMembers = writeMembers;
//Assignments
exports.assignmentsPath = path_1.default.join(__dirname, "../data/assignments.json");
const readAssignments = async () => {
    try {
        const data = await promises_1.default.readFile(exports.assignmentsPath, "utf-8");
        return JSON.parse(data);
    }
    catch (error) {
        throw new Error(`Error reading data: ${error}`);
    }
};
exports.readAssignments = readAssignments;
const writeAssignments = async (assignment) => {
    try {
        await promises_1.default.writeFile(exports.assignmentsPath, JSON.stringify(assignment, null, 2));
    }
    catch (error) {
        throw new Error(`Error writing data: ${error}`);
    }
};
exports.writeAssignments = writeAssignments;
