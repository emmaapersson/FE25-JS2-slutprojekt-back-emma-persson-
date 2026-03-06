"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.assignmentsRouter = void 0;
const express_1 = require("express");
const fileoperations_1 = require("../fileoperations");
const crypto_1 = require("crypto");
const express_validator_1 = require("express-validator");
const validators_1 = require("../validators");
exports.assignmentsRouter = (0, express_1.Router)();
// GET request för alla "assignments"
exports.assignmentsRouter.get("/", async (req, res) => {
    try {
        // console.log("GET /assignments funkar!");
        const dataAssignments = await (0, fileoperations_1.readAssignments)();
        res.json(dataAssignments);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: "Could not read assignments" });
    }
});
// Vallideringsregler
const assignmentValidation = [
    (0, express_validator_1.body)("title").exists().isString().withMessage("Please enter a title."),
    (0, express_validator_1.body)("description")
        .exists()
        .isString()
        .withMessage("Please enter a description."),
    (0, express_validator_1.body)("category")
        .isIn(["Frontend-dev", "Backend-dev", "Design", "Marketing"])
        .withMessage("Category must be selected."),
];
const assignIdValidation = [
    (0, express_validator_1.param)("id").notEmpty().withMessage("Assignment ID is required"),
    (0, express_validator_1.body)("memberId").notEmpty().withMessage("Member ID is required"),
];
// POST request för att skapa en ny "assignment"
exports.assignmentsRouter.post("/", (0, validators_1.validate)(assignmentValidation), async (req, res) => {
    try {
        const isValid = (0, express_validator_1.validationResult)(req).isEmpty();
        if (!isValid) {
            return res.status(400).json({
                message: "Invalid data",
                errors: (0, express_validator_1.validationResult)(req).array(),
            });
        }
        const { title, description, category } = req.body;
        const assignments = await (0, fileoperations_1.readAssignments)();
        // console.log(req.body);
        const newAssignment = {
            id: (0, crypto_1.randomUUID)(),
            title,
            description,
            category,
            status: "new",
            assignedTo: null,
            timestamp: new Date().toDateString(),
        };
        assignments.push(newAssignment);
        await (0, fileoperations_1.writeAssignments)(assignments);
        res.status(201).json(newAssignment);
    }
    catch (error) {
        console.error(error);
        res
            .status(500)
            .json({ message: "Server error - Could not add assignment" });
    }
});
// GET request för att hämta alla "eligible members"
// för en specifik "assignment" baserat på kategorin
exports.assignmentsRouter.get("/:id/eligible-members", async (req, res) => {
    try {
        const { id } = req.params;
        const assignments = await (0, fileoperations_1.readAssignments)();
        const members = await (0, fileoperations_1.readMembers)();
        const assignment = assignments.find((a) => a.id === id);
        if (!assignment) {
            return res.status(404).json({ message: "Assignment not found" });
        }
        const eligibleMembers = members.filter((m) => m.category === assignment.category);
        res.json(eligibleMembers);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Server error - Could not retrieve eligible members",
        });
    }
});
// PATCH request för att tilldela en "assignment" till en "eligible member"
// + ändra status till "doing"
exports.assignmentsRouter.patch("/:id/assign", (0, validators_1.validate)(assignIdValidation), async (req, res) => {
    try {
        const { id } = req.params;
        const { memberId } = req.body;
        const assignments = await (0, fileoperations_1.readAssignments)();
        const members = await (0, fileoperations_1.readMembers)();
        const assignment = assignments.find((a) => a.id === id);
        if (!assignment) {
            return res.status(404).json({ message: "Assignment not found" });
        }
        const member = members.find((m) => m.id === memberId);
        if (!member) {
            return res.status(404).json({ message: "Member not found" });
        }
        if (member.category !== assignment.category) {
            return res
                .status(400)
                .json({ message: "Member is not eligible for this assignment" });
        }
        assignment.assignedTo = memberId;
        assignment.status = "doing";
        await (0, fileoperations_1.writeAssignments)(assignments);
        res.json({
            message: `Assignment:"${assignment.title}" has been assigned to "${member.name}"`,
            assignment,
        });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Server error - Could not assign member to assignment",
        });
    }
});
// PATCH request för att ändra status på en "assignment" till "done"
exports.assignmentsRouter.patch("/:id/done", async (req, res) => {
    try {
        const { id } = req.params;
        const assignments = await (0, fileoperations_1.readAssignments)();
        const assignment = assignments.find((a) => a.id === id);
        if (!assignment) {
            return res.status(404).json({ message: "Assignment not found" });
        }
        assignment.status = "done";
        await (0, fileoperations_1.writeAssignments)(assignments);
        res.json({
            message: `Assignment:"${assignment.title}" has been marked as done`,
            assignment,
        });
    }
    catch (error) {
        console.error(error);
        res
            .status(500)
            .json({ message: "Server error - Could not update assignment status" });
    }
});
// DELETE request för att ta bort en "assignment"
exports.assignmentsRouter.delete("/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const assignments = await (0, fileoperations_1.readAssignments)();
        const index = assignments.findIndex((a) => a.id === id);
        if (index === -1) {
            return res.status(404).json({ message: "Assignment not found" });
        }
        const deleted = assignments.splice(index, 1)[0];
        await (0, fileoperations_1.writeAssignments)(assignments);
        res.json({
            message: `Assignment:"${deleted.title}" has been deleted`,
            deleted,
        });
    }
    catch (error) {
        console.error(error);
        res
            .status(500)
            .json({ message: "Server error - Could not delete assignment" });
    }
});
