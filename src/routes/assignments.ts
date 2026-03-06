import { Router } from "express";
import type { Request, Response } from "express";
import {
  readAssignments,
  writeAssignments,
  readMembers,
} from "../fileoperations";
import type { Assignment } from "../types";
import { randomUUID } from "crypto";
import { body, validationResult, param } from "express-validator";
import { validate } from "../validators";

export const assignmentsRouter = Router();
// GET request för alla "assignments"
assignmentsRouter.get("/", async (req: Request, res: Response) => {
  try {
    // console.log("GET /assignments funkar!");
    const dataAssignments = await readAssignments();
    res.json(dataAssignments);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not read assignments" });
  }
});
// Vallideringsregler
const assignmentValidation = [
  body("title").exists().isString().withMessage("Please enter a title."),
  body("description")
    .exists()
    .isString()
    .withMessage("Please enter a description."),
  body("category")
    .isIn(["Frontend-dev", "Backend-dev", "Design", "Marketing"])
    .withMessage("Category must be selected."),
];

const assignIdValidation = [
  param("id").notEmpty().withMessage("Assignment ID is required"),
  body("memberId").notEmpty().withMessage("Member ID is required"),
];
// POST request för att skapa en ny "assignment"
assignmentsRouter.post(
  "/",
  validate(assignmentValidation),
  async (req: Request, res: Response) => {
    try {
      const isValid = validationResult(req).isEmpty();

      if (!isValid) {
        return res.status(400).json({
          message: "Invalid data",
          errors: validationResult(req).array(),
        });
      }

      const { title, description, category } = req.body;
      const assignments = await readAssignments();
      // console.log(req.body);
      const newAssignment: Assignment = {
        id: randomUUID(),
        title,
        description,
        category,
        status: "new",
        assignedTo: null,
        timestamp: new Date().toDateString(),
      };

      assignments.push(newAssignment);

      await writeAssignments(assignments);
      res.status(201).json(newAssignment);
    } catch (error) {
      console.error(error);
      res
        .status(500)
        .json({ message: "Server error - Could not add assignment" });
    }
  },
);
// GET request för att hämta alla "eligible members"
// för en specifik "assignment" baserat på kategorin
assignmentsRouter.get(
  "/:id/eligible-members",
  async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const assignments = await readAssignments();
      const members = await readMembers();

      const assignment = assignments.find((a) => a.id === id);

      if (!assignment) {
        return res.status(404).json({ message: "Assignment not found" });
      }

      const eligibleMembers = members.filter(
        (m) => m.category === assignment.category,
      );
      res.json(eligibleMembers);
    } catch (error) {
      console.error(error);
      res.status(500).json({
        message: "Server error - Could not retrieve eligible members",
      });
    }
  },
);
// PATCH request för att tilldela en "assignment" till en "eligible member"
// + ändra status till "doing"
assignmentsRouter.patch(
  "/:id/assign",
  validate(assignIdValidation),
  async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { memberId } = req.body;
      const assignments = await readAssignments();
      const members = await readMembers();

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

      await writeAssignments(assignments);
      res.json({
        message: `Assignment:"${assignment.title}" has been assigned to "${member.name}"`,
        assignment,
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({
        message: "Server error - Could not assign member to assignment",
      });
    }
  },
);
// PATCH request för att ändra status på en "assignment" till "done"
assignmentsRouter.patch("/:id/done", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const assignments = await readAssignments();
    const assignment = assignments.find((a) => a.id === id);
    if (!assignment) {
      return res.status(404).json({ message: "Assignment not found" });
    }
    assignment.status = "done";
    await writeAssignments(assignments);
    res.json({
      message: `Assignment:"${assignment.title}" has been marked as done`,
      assignment,
    });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Server error - Could not update assignment status" });
  }
});
// DELETE request för att ta bort en "assignment"
assignmentsRouter.delete("/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const assignments = await readAssignments();
    const index = assignments.findIndex((a) => a.id === id);

    if (index === -1) {
      return res.status(404).json({ message: "Assignment not found" });
    }

    const deleted = assignments.splice(index, 1)[0];
    await writeAssignments(assignments);
    res.json({
      message: `Assignment:"${deleted.title}" has been deleted`,
      deleted,
    });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Server error - Could not delete assignment" });
  }
});
